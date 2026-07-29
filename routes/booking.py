from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Booking, PGListing, User

booking_bp = Blueprint('booking', __name__)


@booking_bp.route('', methods=['POST'])
@jwt_required()
def create_booking():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user or user.role != 'student':
        return jsonify({'error': 'Only students can book'}), 403

    data = request.get_json()
    pg_id = data.get('pg_id')
    room_type = data.get('room_type', 'single')
    pg = db.session.get(PGListing, pg_id)
    if not pg or not pg.is_active:
        return jsonify({'error': 'PG not found'}), 404
    if pg.available_rooms <= 0:
        return jsonify({'error': 'No rooms available'}), 400

    booking = Booking(
        pg_id=pg_id,
        student_id=user.id,
        room_type=room_type,
        move_in_date=data.get('move_in_date'),
        message=data.get('message'),
        status='pending'
    )
    db.session.add(booking)
    db.session.commit()
    return jsonify({'message': 'Booking request sent', 'booking': booking.to_dict()}), 201


@booking_bp.route('', methods=['GET'])
@jwt_required()
def get_my_bookings():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user:
        return jsonify({'error': 'User not found'}), 404
    bookings = Booking.query.filter_by(student_id=user.id).order_by(Booking.created_at.desc()).all()
    return jsonify([b.to_dict() for b in bookings]), 200


@booking_bp.route('/<int:booking_id>/status', methods=['PUT'])
@jwt_required()
def update_booking_status(booking_id):
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    booking = db.session.get(Booking, booking_id)
    if not booking:
        return jsonify({'error': 'Booking not found'}), 404

    pg = db.session.get(PGListing, booking.pg_id)
    # Allow owner of the pg OR the student themselves
    if user.role == 'owner' and pg.owner_id != user.id:
        return jsonify({'error': 'Not authorized'}), 403
    if user.role == 'student' and booking.student_id != user.id:
        return jsonify({'error': 'Not authorized'}), 403

    data = request.get_json()
    new_status = data.get('status')
    valid = ['pending', 'confirmed', 'rejected', 'cancelled']
    if new_status not in valid:
        return jsonify({'error': f'Status must be one of {valid}'}), 400

    # Adjust available rooms if confirmed
    if new_status == 'confirmed' and booking.status != 'confirmed':
        if pg.available_rooms > 0:
            pg.available_rooms -= 1
    elif booking.status == 'confirmed' and new_status in ['cancelled', 'rejected']:
        pg.available_rooms += 1

    booking.status = new_status
    db.session.commit()
    return jsonify({'message': 'Status updated', 'booking': booking.to_dict()}), 200
