from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, PGListing, Amenity, Booking, User
from services.safety import calculate_safety_score

owner_bp = Blueprint('owner', __name__)


def get_owner():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user or user.role != 'owner':
        return None
    return user


@owner_bp.route('/listings', methods=['GET'])
@jwt_required()
def get_my_listings():
    owner = get_owner()
    if not owner:
        return jsonify({'error': 'Owner access required'}), 403
    pgs = PGListing.query.filter_by(owner_id=owner.id).all()
    return jsonify([pg.to_dict() for pg in pgs]), 200


@owner_bp.route('/listings', methods=['POST'])
@jwt_required()
def create_listing():
    owner = get_owner()
    if not owner:
        return jsonify({'error': 'Owner access required'}), 403

    data = request.get_json()
    required = ['name', 'address', 'city', 'gender']
    for f in required:
        if not data.get(f):
            return jsonify({'error': f'{f} is required'}), 400

    pg = PGListing(
        owner_id=owner.id,
        name=data['name'],
        description=data.get('description'),
        address=data['address'],
        city=data['city'],
        locality=data.get('locality'),
        near_landmark=data.get('near_landmark'),
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        rent_single=data.get('rent_single'),
        rent_double=data.get('rent_double'),
        rent_triple=data.get('rent_triple'),
        gender=data['gender'],
        room_types=data.get('room_types'),
        food_available=data.get('food_available', False),
        food_type=data.get('food_type'),
        images=data.get('images', ''),
        whatsapp_number=data.get('whatsapp_number'),
        is_verified=False,
        total_rooms=data.get('total_rooms', 10),
        available_rooms=data.get('available_rooms', 5),
    )

    # Handle amenities
    amenity_names = data.get('amenities', [])
    for aname in amenity_names:
        amenity = Amenity.query.filter_by(name=aname).first()
        if not amenity:
            amenity = Amenity(name=aname)
            db.session.add(amenity)
        pg.amenities.append(amenity)

    pg.safety_score = calculate_safety_score(pg)
    db.session.add(pg)
    db.session.commit()
    return jsonify({'message': 'Listing created', 'pg': pg.to_dict()}), 201


@owner_bp.route('/listings/<int:pg_id>', methods=['PUT'])
@jwt_required()
def update_listing(pg_id):
    owner = get_owner()
    if not owner:
        return jsonify({'error': 'Owner access required'}), 403

    pg = db.session.get(PGListing, pg_id)
    if not pg or pg.owner_id != owner.id:
        return jsonify({'error': 'Listing not found'}), 404

    data = request.get_json()
    fields = ['name', 'description', 'address', 'city', 'locality', 'near_landmark',
              'latitude', 'longitude', 'rent_single', 'rent_double', 'rent_triple',
              'gender', 'room_types', 'food_available', 'food_type', 'images',
              'whatsapp_number', 'total_rooms', 'available_rooms', 'is_active']
    for f in fields:
        if data.get(f) is not None:
            setattr(pg, f, data[f])

    if 'amenities' in data:
        pg.amenities = []
        for aname in data['amenities']:
            amenity = Amenity.query.filter_by(name=aname).first()
            if not amenity:
                amenity = Amenity(name=aname)
                db.session.add(amenity)
            pg.amenities.append(amenity)

    pg.safety_score = calculate_safety_score(pg)
    db.session.commit()
    return jsonify({'message': 'Listing updated', 'pg': pg.to_dict()}), 200


@owner_bp.route('/listings/<int:pg_id>', methods=['DELETE'])
@jwt_required()
def delete_listing(pg_id):
    owner = get_owner()
    if not owner:
        return jsonify({'error': 'Owner access required'}), 403
    pg = db.session.get(PGListing, pg_id)
    if not pg or pg.owner_id != owner.id:
        return jsonify({'error': 'Listing not found'}), 404
    pg.is_active = False
    db.session.commit()
    return jsonify({'message': 'Listing deactivated'}), 200


@owner_bp.route('/bookings', methods=['GET'])
@jwt_required()
def get_owner_bookings():
    owner = get_owner()
    if not owner:
        return jsonify({'error': 'Owner access required'}), 403
    pg_ids = [pg.id for pg in owner.listings]
    bookings = Booking.query.filter(Booking.pg_id.in_(pg_ids)).order_by(Booking.created_at.desc()).all()
    return jsonify([b.to_dict() for b in bookings]), 200


@owner_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_owner_stats():
    owner = get_owner()
    if not owner:
        return jsonify({'error': 'Owner access required'}), 403
    pg_ids = [pg.id for pg in owner.listings]
    total_listings = len(owner.listings)
    active_listings = sum(1 for pg in owner.listings if pg.is_active)
    total_bookings = Booking.query.filter(Booking.pg_id.in_(pg_ids)).count()
    pending_bookings = Booking.query.filter(Booking.pg_id.in_(pg_ids), Booking.status == 'pending').count()
    confirmed_bookings = Booking.query.filter(Booking.pg_id.in_(pg_ids), Booking.status == 'confirmed').count()
    return jsonify({
        'total_listings': total_listings,
        'active_listings': active_listings,
        'total_bookings': total_bookings,
        'pending_bookings': pending_bookings,
        'confirmed_bookings': confirmed_bookings
    }), 200
