import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env file
load_dotenv()

class Config:
    """Base Configuration."""
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-smart-task-organizer-production-grade-256-bit-key'
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'dev-jwt-secret-key-smart-task-organizer-production-grade-256-bit-key'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    
    MYSQL_HOST = os.environ.get('MYSQL_HOST', 'localhost')
    MYSQL_PORT = os.environ.get('MYSQL_PORT', '3306')
    MYSQL_USER = os.environ.get('MYSQL_USER')
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD')
    MYSQL_DATABASE = os.environ.get('MYSQL_DATABASE')
    
    FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:3000')

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    @property
    def SQLALCHEMY_DATABASE_URI(self):
        if not all([self.MYSQL_USER, self.MYSQL_DATABASE]):
            raise ValueError(
                "Database configuration error: MYSQL_USER and MYSQL_DATABASE environment variables must be specified."
            )
        pwd = f":{self.MYSQL_PASSWORD}" if self.MYSQL_PASSWORD else ""
        return f"mysql+pymysql://{self.MYSQL_USER}{pwd}@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}?charset=utf8mb4"

class DevelopmentConfig(Config):
    """Development Configuration."""
    DEBUG = True

class TestingConfig(Config):
    """Testing Configuration."""
    TESTING = True
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.environ.get('TEST_DATABASE_URI', 'sqlite:///:memory:')
    JWT_SECRET_KEY = 'testing-jwt-secret-key-production-grade-256-bit-key'
    SECRET_KEY = 'testing-secret-key-production-grade-256-bit-key'

class ProductionConfig(Config):
    """Production Configuration."""
    DEBUG = False
    TESTING = False

    def __init__(self):
        super().__init__()
        if not os.environ.get('SECRET_KEY') or not os.environ.get('JWT_SECRET_KEY'):
            raise ValueError(
                "CRITICAL: SECRET_KEY and JWT_SECRET_KEY environment variables must be explicitly set in Production!"
            )
    
    @property
    def SQLALCHEMY_DATABASE_URI(self):
        # Strict validation in production
        if not self.MYSQL_USER or not self.MYSQL_PASSWORD or not self.MYSQL_DATABASE:
            raise ValueError(
                "CRITICAL: MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE must be configured for Production!"
            )
        return super().SQLALCHEMY_DATABASE_URI

config_by_name = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig,
}
