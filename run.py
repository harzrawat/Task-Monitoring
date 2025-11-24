from app import create_app
from app.extensions import socketio


app = create_app()

if __name__ == "__main__":
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)

# from app import create_app
# from flask_socketio import SocketIO
# import eventlet

# eventlet.monkey_patch()  # optional but good practice

# app = create_app()
# socketio = SocketIO(app, async_mode='eventlet')  # key change

# if __name__ == "__main__":
#     socketio.run(app, debug=True, host='0.0.0.0', port=5000, ssl_context=('/etc/letsencrypt/live/mathisys.com/fullchain.pem','/etc/letsencrypt/live/mathisys.com/privkey.pem') )
# from app import create_app
# from flask_socketio import SocketIO
# import eventlet

# eventlet.monkey_patch()  # optional but good practice

# app = create_app()
# socketio = SocketIO(app, async_mode='eventlet')  # key change

# if __name__ == "__main__":
#     socketio.run(
#         app,
#         debug=True,
#         host='0.0.0.0',
#         port=5000,
#         ssl_context=(
#             '/etc/letsencrypt/live/mathisys.com/fullchain.pem',
#             '/etc/letsencrypt/live/mathisys.com/privkey.pem'
#         )
#     )
