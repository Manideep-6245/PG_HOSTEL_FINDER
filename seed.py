"""
Seed script: populates database with realistic Indian PG/Hostel data.
Run: python seed.py
"""
import sys, os
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app import create_app
from models import db, User, PGListing, Amenity, Booking, Review
from services.safety import calculate_safety_score

app = create_app()

AMENITIES = [
    ('Wi-Fi', '📶'), ('AC', '❄️'), ('CCTV', '📷'), ('24/7 Security', '🔒'),
    ('Power Backup', '🔋'), ('Washing Machine', '🧺'), ('Food Included', '🍽️'),
    ('Water Purifier', '💧'), ('Parking', '🅿️'), ('Gym', '🏋️'),
    ('Fire Safety', '🔥'), ('Female Warden', '👩'), ('Housekeeping', '🧹'),
    ('Study Room', '📚'), ('Common TV', '📺'), ('Lift', '🛗'),
]

PGS = [
    {
        'name': 'Royal Boys PG - Koramangala',
        'description': 'Premium PG for working professionals near top IT parks in Bangalore. Fully furnished rooms with all modern amenities.',
        'address': '5th Block, Koramangala, Bangalore',
        'city': 'Bangalore',
        'locality': 'Koramangala',
        'near_landmark': 'Embassy Tech Village, Wipro, Infosys',
        'latitude': 12.9352, 'longitude': 77.6245,
        'rent_single': 12000, 'rent_double': 8500, 'rent_triple': 6000,
        'gender': 'boys', 'room_types': 'single,double,triple',
        'food_available': True, 'food_type': 'veg',
        'whatsapp_number': '919876543210',
        'total_rooms': 20, 'available_rooms': 5,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', '24/7 Security', 'Power Backup', 'Washing Machine', 'Food Included', 'Water Purifier', 'Fire Safety', 'Housekeeping'],
        'images': 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800|https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800|https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=800',
        'reviews': [
            {'rating': 5, 'comment': 'Amazing PG! Clean rooms, great food, and very secure. Highly recommend for IT professionals.', 'anonymous': False},
            {'rating': 4, 'comment': 'Good facilities, owner is very cooperative. Wi-Fi speed could be better.', 'anonymous': False},
            {'rating': 5, 'comment': 'Best PG in Koramangala! Worth every rupee.', 'anonymous': True},
        ]
    },
    {
        'name': 'Shree Girls Hostel - Baner',
        'description': 'Safe and comfortable hostel for women professionals and students near Balewadi and IT hubs in Pune.',
        'address': 'Baner Road, Near Sus Circle, Pune',
        'city': 'Pune',
        'locality': 'Baner',
        'near_landmark': 'Symbiosis College, Balewadi IT Park',
        'latitude': 18.5646, 'longitude': 73.7769,
        'rent_single': 10000, 'rent_double': 7000, 'rent_triple': None,
        'gender': 'girls', 'room_types': 'single,double',
        'food_available': True, 'food_type': 'both',
        'whatsapp_number': '919812345678',
        'total_rooms': 15, 'available_rooms': 3,
        'amenities': ['Wi-Fi', 'CCTV', '24/7 Security', 'Female Warden', 'Power Backup', 'Food Included', 'Water Purifier', 'Fire Safety', 'Housekeeping', 'Study Room'],
        'images': 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800|https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800|https://images.unsplash.com/photo-1560185127-6a7b5f0a9f78?w=800',
        'reviews': [
            {'rating': 5, 'comment': 'Excellent hostel for girls! Very safe and clean. Warden is very caring.', 'anonymous': False},
            {'rating': 4, 'comment': 'Good food and safe environment. Happy with the overall experience.', 'anonymous': True},
        ]
    },
    {
        'name': 'Sri Venkatesh PG - Madhapur',
        'description': 'Affordable and clean PG near HITEC City, ideal for IT professionals. Easy access to major tech companies.',
        'address': 'Arunodaya Colony, Madhapur, Hyderabad',
        'city': 'Hyderabad',
        'locality': 'Madhapur',
        'near_landmark': 'HITEC City, Cyberabad, Microsoft, Amazon',
        'latitude': 17.4504, 'longitude': 78.3920,
        'rent_single': 9000, 'rent_double': 6500, 'rent_triple': 4500,
        'gender': 'boys', 'room_types': 'single,double,triple',
        'food_available': True, 'food_type': 'both',
        'whatsapp_number': '919700123456',
        'total_rooms': 25, 'available_rooms': 8,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', 'Power Backup', 'Food Included', 'Washing Machine', 'Water Purifier', 'Parking', 'Housekeeping'],
        'images': 'https://images.unsplash.com/photo-1535827841776-24afc1e255ac?w=800|https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800|https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800',
        'reviews': [
            {'rating': 4, 'comment': 'Great location near HITEC City. Food is tasty and the rooms are decent.', 'anonymous': False},
            {'rating': 3, 'comment': 'Average PG. Management could be more responsive.', 'anonymous': False},
            {'rating': 4, 'comment': 'Good for the price. Would recommend to IT folks.', 'anonymous': True},
        ]
    },
    {
        'name': 'Lakshmi Ladies PG - T. Nagar',
        'description': 'Premium ladies PG in the heart of Chennai, close to major colleges and shopping areas.',
        'address': 'Usman Road, T. Nagar, Chennai',
        'city': 'Chennai',
        'locality': 'T. Nagar',
        'near_landmark': 'Stella Maris College, DG Vaishnav College, T. Nagar Metro',
        'latitude': 13.0418, 'longitude': 80.2341,
        'rent_single': 9500, 'rent_double': 6500, 'rent_triple': None,
        'gender': 'girls', 'room_types': 'single,double',
        'food_available': True, 'food_type': 'veg',
        'whatsapp_number': '919944123456',
        'total_rooms': 18, 'available_rooms': 4,
        'amenities': ['Wi-Fi', 'CCTV', 'Female Warden', '24/7 Security', 'Food Included', 'Washing Machine', 'Water Purifier', 'Fire Safety', 'Study Room', 'Common TV'],
        'images': 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800|https://images.unsplash.com/photo-1560448075-bb485b067938?w=800|https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800',
        'reviews': [
            {'rating': 5, 'comment': 'Excellent PG for ladies! Feels like home. Food is amazing.', 'anonymous': False},
            {'rating': 4, 'comment': 'Very safe neighbourhood. Clean bathrooms and good food quality.', 'anonymous': False},
        ]
    },
    {
        'name': 'Capital PG - Laxmi Nagar',
        'description': 'Budget-friendly unisex PG in Laxmi Nagar, Delhi. Close to metro and major universities.',
        'address': 'Block A, Laxmi Nagar, New Delhi',
        'city': 'Delhi',
        'locality': 'Laxmi Nagar',
        'near_landmark': 'Delhi University East Campus, Nirma Institute, Laxmi Nagar Metro',
        'latitude': 28.6302, 'longitude': 77.2767,
        'rent_single': 11000, 'rent_double': 7000, 'rent_triple': 5000,
        'gender': 'unisex', 'room_types': 'single,double,triple',
        'food_available': False, 'food_type': None,
        'whatsapp_number': '919811234567',
        'total_rooms': 30, 'available_rooms': 10,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', '24/7 Security', 'Power Backup', 'Washing Machine', 'Parking', 'Lift', 'Common TV'],
        'images': 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800|https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800|https://images.unsplash.com/photo-1630699144867-37acec79df3e?w=800',
        'reviews': [
            {'rating': 4, 'comment': 'Great value for money in Delhi. Close to metro, very convenient.', 'anonymous': False},
            {'rating': 3, 'comment': 'Decent PG. Security could be better but affordable.', 'anonymous': True},
        ]
    },
    {
        'name': 'Andheri Comfort Homes - Andheri West',
        'description': 'Modern PG accommodation near film studios and IT offices in Mumbai. Fully furnished.',
        'address': 'Yari Road, Andheri West, Mumbai',
        'city': 'Mumbai',
        'locality': 'Andheri West',
        'near_landmark': 'Film City, TCS, SBI Bandra, Andheri Metro',
        'latitude': 19.1315, 'longitude': 72.8234,
        'rent_single': 18000, 'rent_double': 12000, 'rent_triple': None,
        'gender': 'unisex', 'room_types': 'single,double',
        'food_available': True, 'food_type': 'veg',
        'whatsapp_number': '919820123456',
        'total_rooms': 12, 'available_rooms': 2,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', 'Power Backup', 'Food Included', 'Washing Machine', 'Water Purifier', 'Lift', 'Gym', 'Housekeeping'],
        'images': 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=800|https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800|https://images.unsplash.com/photo-1486304873000-235643847519?w=800',
        'reviews': [
            {'rating': 5, 'comment': 'Premium PG with all amenities. Worth the price in Mumbai.', 'anonymous': False},
            {'rating': 4, 'comment': 'Well maintained. Housekeeping is excellent. Good food.', 'anonymous': False},
        ]
    },
    {
        'name': 'IIT Gate PG - Powai',
        'description': 'Student-focused PG near IIT Bombay and Hiranandani Business Park. Excellent study environment.',
        'address': 'Hiranandani Gardens, Powai, Mumbai',
        'city': 'Mumbai',
        'locality': 'Powai',
        'near_landmark': 'IIT Bombay, Hiranandani Hospital, Powai Lake',
        'latitude': 19.1196, 'longitude': 72.9093,
        'rent_single': 14000, 'rent_double': 9000, 'rent_triple': 7000,
        'gender': 'boys', 'room_types': 'single,double,triple',
        'food_available': True, 'food_type': 'both',
        'whatsapp_number': '919821234567',
        'total_rooms': 22, 'available_rooms': 6,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', '24/7 Security', 'Power Backup', 'Food Included', 'Washing Machine', 'Water Purifier', 'Study Room', 'Gym', 'Fire Safety'],
        'images': 'https://images.unsplash.com/photo-1535827841776-24afc1e255ac?w=800|https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800|https://images.unsplash.com/photo-1560185127-6a7b5f0a9f78?w=800',
        'reviews': [
            {'rating': 5, 'comment': 'Perfect for IIT students. Quiet environment, great Wi-Fi speed.', 'anonymous': False},
            {'rating': 5, 'comment': 'Best student accommodation near IIT. Study room is a blessing!', 'anonymous': True},
        ]
    },
    {
        'name': 'Green Valley Girls PG - Whitefield',
        'description': 'Spacious and secure girls PG in Whitefield, Bangalore. Near major IT companies.',
        'address': 'Varthur Road, Whitefield, Bangalore',
        'city': 'Bangalore',
        'locality': 'Whitefield',
        'near_landmark': 'ITPL, Prestige Tech Park, Manipal Hospital',
        'latitude': 12.9698, 'longitude': 77.7499,
        'rent_single': 10000, 'rent_double': 7500, 'rent_triple': None,
        'gender': 'girls', 'room_types': 'single,double',
        'food_available': True, 'food_type': 'veg',
        'whatsapp_number': '919845123456',
        'total_rooms': 16, 'available_rooms': 4,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', 'Female Warden', '24/7 Security', 'Power Backup', 'Food Included', 'Washing Machine', 'Water Purifier', 'Fire Safety', 'Housekeeping'],
        'images': 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800|https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800|https://images.unsplash.com/photo-1560185127-6a7b5f0a9f78?w=800',
        'reviews': [
            {'rating': 5, 'comment': 'Very safe and clean. Female warden is always available. Great food!', 'anonymous': False},
            {'rating': 4, 'comment': 'Good PG overall. Location is convenient for ITPL office goers.', 'anonymous': False},
        ]
    },
    {
        'name': 'Nandini Boys Hostel - Hinjewadi',
        'description': 'Budget PG for boys near Phase 1, 2, and 3 of Hinjewadi IT Park, Pune.',
        'address': 'Wakad Road, Hinjewadi Phase 1, Pune',
        'city': 'Pune',
        'locality': 'Hinjewadi',
        'near_landmark': 'Infosys Hinjewadi, Wipro, Tech Mahindra, Cognizant',
        'latitude': 18.5975, 'longitude': 73.7387,
        'rent_single': 8000, 'rent_double': 5500, 'rent_triple': 4000,
        'gender': 'boys', 'room_types': 'single,double,triple',
        'food_available': True, 'food_type': 'both',
        'whatsapp_number': '919823456789',
        'total_rooms': 28, 'available_rooms': 7,
        'amenities': ['Wi-Fi', 'CCTV', '24/7 Security', 'Power Backup', 'Food Included', 'Washing Machine', 'Water Purifier', 'Parking', 'Common TV'],
        'images': 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800|https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800|https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=800',
        'reviews': [
            {'rating': 3, 'comment': 'Decent PG for the price. Location is very convenient for IT Park.', 'anonymous': False},
            {'rating': 4, 'comment': 'Value for money! Food quality is good. Recommended for freshers.', 'anonymous': True},
        ]
    },
    {
        'name': 'Bharat PG - Sector 62 Noida',
        'description': 'Modern PG near Sector 62 IT hub and several engineering colleges in Noida.',
        'address': 'H Block, Sector 62, Noida',
        'city': 'Noida',
        'locality': 'Sector 62',
        'near_landmark': 'HCL Technologies, Adobe India, KIET Engineering',
        'latitude': 28.6272, 'longitude': 77.3630,
        'rent_single': 10000, 'rent_double': 7000, 'rent_triple': 5500,
        'gender': 'unisex', 'room_types': 'single,double,triple',
        'food_available': True, 'food_type': 'veg',
        'whatsapp_number': '919871234567',
        'total_rooms': 20, 'available_rooms': 5,
        'amenities': ['Wi-Fi', 'AC', 'CCTV', '24/7 Security', 'Power Backup', 'Food Included', 'Washing Machine', 'Gym', 'Study Room', 'Lift'],
        'images': 'https://images.unsplash.com/photo-1486304873000-235643847519?w=800|https://images.unsplash.com/photo-1535827841776-24afc1e255ac?w=800|https://images.unsplash.com/photo-1560448075-bb485b067938?w=800',
        'reviews': [
            {'rating': 4, 'comment': 'Good PG near IT hub. Gym access is a big plus!', 'anonymous': False},
            {'rating': 4, 'comment': 'Clean and well maintained. Food is tasty.', 'anonymous': False},
        ]
    },
]


def seed():
    with app.app_context():
        # Clear existing data
        db.drop_all()
        db.create_all()
        print("✅ Database reset.")

        # Create amenities
        amenity_map = {}
        for name, icon in AMENITIES:
            a = Amenity(name=name, icon=icon)
            db.session.add(a)
            amenity_map[name] = a
        db.session.flush()
        print(f"✅ {len(AMENITIES)} amenities created.")

        # Create owner
        owner = User(name='Rajesh Kumar', email='owner@royalpg.com', phone='9876500000', role='owner', gender='male', city='Bangalore')
        owner.set_password('password')
        db.session.add(owner)

        owner2 = User(name='Meena Iyer', email='owner2@royalpg.com', phone='9812300000', role='owner', gender='female', city='Chennai')
        owner2.set_password('password')
        db.session.add(owner2)

        # Create student users
        student1 = User(name='Arjun Sharma', email='arjun@gmail.com', phone='9900000001', role='student', gender='male', city='Bangalore', budget=12000)
        student1.set_password('password')
        db.session.add(student1)

        student2 = User(name='Priya Nair', email='priya@gmail.com', phone='9900000002', role='student', gender='female', city='Pune', budget=9000)
        student2.set_password('password')
        db.session.add(student2)

        db.session.flush()
        print("✅ Users created.")

        # Create PG listings
        owners = [owner, owner2]
        all_pg_ids = []
        for i, data in enumerate(PGS):
            amenity_names = data.pop('reviews')
            pg_amenity_names = data.pop('amenities')
            curr_owner = owners[i % 2]
            pg = PGListing(owner_id=curr_owner.id, **data)

            for aname in pg_amenity_names:
                if aname in amenity_map:
                    pg.amenities.append(amenity_map[aname])

            db.session.add(pg)
            db.session.flush()

            # Add reviews
            review_data = amenity_names
            students_pool = [student1, student2]
            for j, rv in enumerate(review_data):
                comment = rv['comment']
                sentiment = 0.0
                try:
                    from textblob import TextBlob
                    sentiment = TextBlob(comment).sentiment.polarity
                except Exception:
                    pass
                rev = Review(
                    pg_id=pg.id,
                    user_id=students_pool[j % 2].id,
                    rating=rv['rating'],
                    comment=comment,
                    sentiment_score=sentiment,
                    is_anonymous=rv['anonymous']
                )
                db.session.add(rev)

            db.session.flush()
            pg.safety_score = calculate_safety_score(pg)
            all_pg_ids.append(pg.id)

        print(f"✅ {len(PGS)} PG listings created with reviews.")

        # Sample bookings
        b1 = Booking(pg_id=all_pg_ids[0], student_id=student1.id, room_type='double', move_in_date='2024-04-01', status='confirmed', message='Looking forward to moving in!')
        b2 = Booking(pg_id=all_pg_ids[1], student_id=student2.id, room_type='single', move_in_date='2024-04-15', status='pending', message='Need a single room from April 15')
        db.session.add_all([b1, b2])

        db.session.commit()
        print("✅ Sample bookings created.")
        print("\n🎉 Seeding complete!")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
        print("📧 Student Login:  arjun@gmail.com / password")
        print("📧 Student Login:  priya@gmail.com / password")
        print("📧 Owner Login:    owner@royalpg.com / password")
        print("📧 Owner Login:    owner2@royalpg.com / password")
        print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")


if __name__ == '__main__':
    seed()
