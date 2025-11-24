from flask_socketio import SocketIO
from app.config import Config
from pymongo import MongoClient

socketio = SocketIO()
client = MongoClient(Config.MONGO_URI)
db = client.get_default_database()