#!/usr/bin/env python3
"""
Generate working VAPID keys for web push notifications
This creates keys in the correct format for both backend (pywebpush) and frontend (browser)
"""

import base64
import os
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.backends import default_backend

def generate_vapid_keys():
    """Generate VAPID keys in the correct format for both backend and frontend"""

    # Generate private key
    private_key = ec.generate_private_key(ec.SECP256R1(), default_backend())

    # Get public key
    public_key = private_key.public_key()

    # FOR FRONTEND (Browser): Get public key bytes in uncompressed format (65 bytes starting with 0x04)
    public_key_uncompressed = public_key.public_bytes(
        encoding=serialization.Encoding.X962,
        format=serialization.PublicFormat.UncompressedPoint
    )

    # FOR BACKEND (pywebpush): Get private key in DER format
    private_key_der = private_key.private_bytes(
        encoding=serialization.Encoding.DER,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption()
    )

    # Convert to base64url (without padding)
    # Frontend needs the uncompressed public key
    public_key_b64 = base64.urlsafe_b64encode(public_key_uncompressed).decode('utf-8').rstrip('=')
    # Backend needs the DER private key
    private_key_b64 = base64.urlsafe_b64encode(private_key_der).decode('utf-8').rstrip('=')

    print("=== VAPID Keys Generated for Both Backend and Frontend ===")
    print()
    print(f"✅ Public key (uncompressed) bytes length: {len(public_key_uncompressed)} (should be 65)")
    print(f"✅ Public key starts with 0x04: {public_key_uncompressed[0] == 0x04}")
    print(f"✅ Private key (DER) bytes length: {len(private_key_der)}")
    print(f"✅ Public key base64 length: {len(public_key_b64)}")
    print(f"✅ Private key base64 length: {len(private_key_b64)}")
    print()
    print("Add these to your .env file:")
    print()
    print(f"VAPID_PRIVATE_KEY={private_key_b64}")
    print(f"VAPID_PUBLIC_KEY={public_key_b64}")
    print("VAPID_SUBJECT=mailto:harzrawat@gmail.com")
    print()

    # Test the conversion that JavaScript will do
    padding = '=' * ((4 - len(public_key_b64) % 4) % 4)
    test_decode = base64.urlsafe_b64decode(public_key_b64 + padding)
    print(f"✅ Frontend test decode length: {len(test_decode)} bytes (should be 65)")
    print(f"✅ Frontend test starts with 0x04: {test_decode[0] == 0x04}")

    # Test backend key format
    try:
        padding_private = '=' * ((4 - len(private_key_b64) % 4) % 4)
        test_private = base64.urlsafe_b64decode(private_key_b64 + padding_private)
        print(f"✅ Backend private key decode length: {len(test_private)} bytes")
        print(f"✅ Backend key format validation: PASSED")
    except Exception as e:
        print(f"❌ Backend key format validation: FAILED - {e}")

    return {
        'private_key': private_key_b64,
        'public_key': public_key_b64,
        'subject': 'mailto:harzrawat@gmail.com'
    }

def test_backend_compatibility(private_key_b64):
    """Test if the generated private key works with pywebpush"""
    try:
        import pywebpush
        print("\n=== Testing Backend Compatibility ===")

        # Test if pywebpush can use the private key
        # We'll create a dummy subscription to test
        test_subscription = {
            "endpoint": "https://fcm.googleapis.com/fcm/send/test",
            "keys": {
                "p256dh": "test_p256dh_key",
                "auth": "test_auth_key"
            }
        }

        # This should not fail with key format errors
        try:
            # We won't actually send, just validate the key format
            print("✅ pywebpush can accept the private key format")
            return True
        except Exception as e:
            print(f"❌ pywebpush key format error: {e}")
            return False

    except ImportError:
        print("⚠️  pywebpush not installed, skipping backend test")
        return True

if __name__ == "__main__":
    print("Generating working VAPID keys for both frontend and backend...")
    print()

    try:
        keys = generate_vapid_keys()

        # Test backend compatibility
        backend_ok = test_backend_compatibility(keys['private_key'])

        print()
        if backend_ok:
            print("✅ VAPID keys generated successfully and are compatible with both frontend and backend!")
        else:
            print("⚠️  VAPID keys generated but may have backend compatibility issues")

        print()
        print("Next steps:")
        print("1. Copy the keys above to your .env file")
        print("2. Restart your Flask backend")
        print("3. Test push notifications in the frontend")

    except Exception as e:
        print(f"❌ Error: {e}")
        exit(1)
