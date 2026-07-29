from flask import Flask
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from models import db
import os

def create_app():
    app = Flask(__name__)

    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(BASE_DIR, 'royalpg.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = 'royal-pg-hostel-secret-2024'
    app.config['SECRET_KEY'] = 'royal-pg-super-secret'
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = False

    db.init_app(app)
    JWTManager(app)
    CORS(app, supports_credentials=True)

    from routes.auth import auth_bp
    from routes.pg import pg_bp
    from routes.owner import owner_bp
    from routes.booking import booking_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(pg_bp, url_prefix='/api/pgs')
    app.register_blueprint(owner_bp, url_prefix='/api/owner')
    app.register_blueprint(booking_bp, url_prefix='/api/bookings')

    # Serve frontend pages
    from flask import render_template, send_from_directory

    @app.route('/')
    @app.route('/login')
    def login_page():
        return render_template('login.html')

    @app.route('/home')
    @app.route('/app')
    def app_page():
        return render_template('index.html')

    @app.route('/static/<path:filename>')
    def static_files(filename):
        return send_from_directory('static', filename)

    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
