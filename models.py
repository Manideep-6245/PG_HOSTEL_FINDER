from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(200), unique=True, nullable=False)
    phone = db.Column(db.String(15), nullable=True)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='student')  # 'student' or 'owner'
    gender = db.Column(db.String(10), nullable=True)
    city = db.Column(db.String(100), nullable=True)
    budget = db.Column(db.Integer, nullable=True)
    preferred_language = db.Column(db.String(10), default='en')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    listings = db.relationship('PGListing', backref='owner', lazy=True, foreign_keys='PGListing.owner_id')
    bookings = db.relationship('Booking', backref='student', lazy=True, foreign_keys='Booking.student_id')
    reviews = db.relationship('Review', backref='author', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'role': self.role,
            'gender': self.gender,
            'city': self.city,
            'budget': self.budget,
            'preferred_language': self.preferred_language
        }


class Amenity(db.Model):
    __tablename__ = 'amenities'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    icon = db.Column(db.String(50), nullable=True)


pg_amenities = db.Table('pg_amenities',
    db.Column('pg_id', db.Integer, db.ForeignKey('pg_listings.id'), primary_key=True),
    db.Column('amenity_id', db.Integer, db.ForeignKey('amenities.id'), primary_key=True)
)


class PGListing(db.Model):
    __tablename__ = 'pg_listings'
    id = db.Column(db.Integer, primary_key=True)
    owner_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    address = db.Column(db.String(500), nullable=False)
    city = db.Column(db.String(100), nullable=False)
    locality = db.Column(db.String(200), nullable=True)
    near_landmark = db.Column(db.String(300), nullable=True)  # near college/IT park
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    rent_single = db.Column(db.Integer, nullable=True)
    rent_double = db.Column(db.Integer, nullable=True)
    rent_triple = db.Column(db.Integer, nullable=True)
    gender = db.Column(db.String(20), nullable=False, default='unisex')  # boys/girls/unisex
    room_types = db.Column(db.String(200), nullable=True)  # "single,double,triple"
    food_available = db.Column(db.Boolean, default=False)
    food_type = db.Column(db.String(50), nullable=True)  # veg/non-veg/both
    images = db.Column(db.Text, nullable=True)  # JSON list of image URLs
    whatsapp_number = db.Column(db.String(15), nullable=True)
    is_verified = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    safety_score = db.Column(db.Float, default=0.0)
    total_rooms = db.Column(db.Integer, default=10)
    available_rooms = db.Column(db.Integer, default=5)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    amenities = db.relationship('Amenity', secondary=pg_amenities, lazy='subquery',
                                 backref=db.backref('pgs', lazy=True))
    bookings = db.relationship('Booking', backref='pg', lazy=True)
    reviews = db.relationship('Review', backref='pg', lazy=True)

    def to_dict(self, include_reviews=False):
        amenity_names = [a.name for a in self.amenities]
        avg_rating = 0
        if self.reviews:
            avg_rating = round(sum(r.rating for r in self.reviews) / len(self.reviews), 1)

        data = {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'address': self.address,
            'city': self.city,
            'locality': self.locality,
            'near_landmark': self.near_landmark,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'rent_single': self.rent_single,
            'rent_double': self.rent_double,
            'rent_triple': self.rent_triple,
            'gender': self.gender,
            'room_types': self.room_types.split(',') if self.room_types else [],
            'food_available': self.food_available,
            'food_type': self.food_type,
            'images': self.images.split('|') if self.images else [],
            'whatsapp_number': self.whatsapp_number,
            'is_verified': self.is_verified,
            'is_active': self.is_active,
            'safety_score': self.safety_score,
            'total_rooms': self.total_rooms,
            'available_rooms': self.available_rooms,
            'amenities': amenity_names,
            'avg_rating': avg_rating,
            'review_count': len(self.reviews),
            'owner_name': self.owner.name if self.owner else 'Unknown'
        }
        if include_reviews:
            data['reviews'] = [r.to_dict() for r in self.reviews]
        return data


class Booking(db.Model):
    __tablename__ = 'bookings'
    id = db.Column(db.Integer, primary_key=True)
    pg_id = db.Column(db.Integer, db.ForeignKey('pg_listings.id'), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    room_type = db.Column(db.String(20), nullable=False)  # single/double/triple
    move_in_date = db.Column(db.String(20), nullable=True)
    status = db.Column(db.String(30), default='pending')  # pending/confirmed/rejected/cancelled
    message = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'pg_id': self.pg_id,
            'pg_name': self.pg.name if self.pg else '',
            'pg_city': self.pg.city if self.pg else '',
            'student_id': self.student_id,
            'student_name': self.student.name if self.student else '',
            'room_type': self.room_type,
            'move_in_date': self.move_in_date,
            'status': self.status,
            'message': self.message,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M')
        }


class Review(db.Model):
    __tablename__ = 'reviews'
    id = db.Column(db.Integer, primary_key=True)
    pg_id = db.Column(db.Integer, db.ForeignKey('pg_listings.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    comment = db.Column(db.Text, nullable=True)
    sentiment_score = db.Column(db.Float, default=0.0)  # -1 to 1
    is_anonymous = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        name = 'Anonymous' if self.is_anonymous else (self.author.name if self.author else 'User')
        return {
            'id': self.id,
            'pg_id': self.pg_id,
            'user_name': name,
            'rating': self.rating,
            'comment': self.comment,
            'sentiment_score': self.sentiment_score,
            'is_anonymous': self.is_anonymous,
            'created_at': self.created_at.strftime('%Y-%m-%d')
        }
