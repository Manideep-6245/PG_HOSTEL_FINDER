from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import db, PGListing, Amenity, Review, User
from services.safety import calculate_safety_score
from services.recommendation import get_recommendations

pg_bp = Blueprint('pg', __name__)


@pg_bp.route('', methods=['GET'])
def search_pgs():
    q = request.args
    city = q.get('city', '').strip()
    gender = q.get('gender', '').strip()
    room_type = q.get('room_type', '').strip()
    min_rent = q.get('min_rent', type=int)
    max_rent = q.get('max_rent', type=int)
    food = q.get('food')
    amenities_filter = q.get('amenities', '')
    landmark = q.get('landmark', '').strip()
    sort_by = q.get('sort_by', 'safety')

    query = PGListing.query.filter_by(is_active=True)

    if city:
        query = query.filter(PGListing.city.ilike(f'%{city}%'))
    if landmark:
        query = query.filter(
            db.or_(
                PGListing.near_landmark.ilike(f'%{landmark}%'),
                PGListing.locality.ilike(f'%{landmark}%'),
                PGListing.address.ilike(f'%{landmark}%')
            )
        )
    if gender and gender != 'all':
        query = query.filter(
            db.or_(PGListing.gender == gender, PGListing.gender == 'unisex')
        )
    if food == 'true':
        query = query.filter(PGListing.food_available == True)

    if min_rent is not None:
        query = query.filter(
            db.or_(
                PGListing.rent_single >= min_rent,
                PGListing.rent_double >= min_rent,
                PGListing.rent_triple >= min_rent
            )
        )
    if max_rent is not None:
        query = query.filter(
            db.or_(
                PGListing.rent_single <= max_rent,
                PGListing.rent_double <= max_rent,
                PGListing.rent_triple <= max_rent
            )
        )

    pgs = query.all()

    if amenities_filter:
        wanted = [a.strip().lower() for a in amenities_filter.split(',')]
        pgs = [
            pg for pg in pgs
            if all(any(w in a.name.lower() for a in pg.amenities) for w in wanted)
        ]

    if room_type:
        pgs = [pg for pg in pgs if pg.room_types and room_type.lower() in pg.room_types.lower()]

    if sort_by == 'safety':
        pgs.sort(key=lambda x: x.safety_score, reverse=True)
    elif sort_by == 'price_asc':
        pgs.sort(key=lambda x: x.rent_single or x.rent_double or 99999)
    elif sort_by == 'price_desc':
        pgs.sort(key=lambda x: x.rent_single or x.rent_double or 0, reverse=True)
    elif sort_by == 'rating':
        pgs.sort(key=lambda x: (sum(r.rating for r in x.reviews) / len(x.reviews)) if x.reviews else 0, reverse=True)

    return jsonify([pg.to_dict() for pg in pgs]), 200


@pg_bp.route('/<int:pg_id>', methods=['GET'])
def get_pg(pg_id):
    pg = db.session.get(PGListing, pg_id)
    if not pg or not pg.is_active:
        return jsonify({'error': 'PG not found'}), 404
    # Recalculate safety score dynamically
    score = calculate_safety_score(pg)
    pg.safety_score = score
    db.session.commit()
    return jsonify(pg.to_dict(include_reviews=True)), 200


@pg_bp.route('/recommend', methods=['GET'])
@jwt_required()
def recommend():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user:
        return jsonify({'error': 'User not found'}), 404
    pgs = get_recommendations(user)
    return jsonify([pg.to_dict() for pg in pgs]), 200


@pg_bp.route('/<int:pg_id>/review', methods=['POST'])
@jwt_required()
def add_review(pg_id):
    user_id = get_jwt_identity()
    pg = db.session.get(PGListing, pg_id)
    if not pg:
        return jsonify({'error': 'PG not found'}), 404

    data = request.get_json()
    rating = data.get('rating')
    if not rating or not (1 <= int(rating) <= 5):
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400

    # Sentiment analysis
    comment = data.get('comment', '')
    sentiment = 0.0
    if comment:
        try:
            from textblob import TextBlob
            sentiment = TextBlob(comment).sentiment.polarity
        except Exception:
            pass

    review = Review(
        pg_id=pg_id,
        user_id=int(user_id),
        rating=int(rating),
        comment=comment,
        sentiment_score=sentiment,
        is_anonymous=data.get('is_anonymous', False)
    )
    db.session.add(review)

    # Update safety score
    pg.safety_score = calculate_safety_score(pg)
    db.session.commit()

    return jsonify({'message': 'Review added', 'review': review.to_dict()}), 201
