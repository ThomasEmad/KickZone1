#!/usr/bin/env python3
"""
Debug script to test registration functionality
"""
import json
import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, 'backend')

try:
    import requests
    from requests.auth import HTTPBasicAuth
    
    print("🚀 Starting Registration Debug Test")
    print("=" * 50)
    
    url = 'http://localhost:8000/api/users/register/'
    headers = {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
    
    # Test data
    data = {
        'username': 'testuser_debug',
        'email': 'testdebug@example.com',
        'password': 'TestPassword123',
        'password_confirm': 'TestPassword123',
        'first_name': 'Test',
        'last_name': 'User',
        'user_type': 'player'
    }
    
    print(f"📡 Testing POST to: {url}")
    print(f"📋 Data: {json.dumps(data, indent=2)}")
    
    try:
        response = requests.post(url, json=data, headers=headers, timeout=10)
        print(f"📊 Status Code: {response.status_code}")
        print(f"📄 Response Headers: {dict(response.headers)}")
        print(f"📝 Response Body: {response.text}")
        
        if response.status_code == 201:
            print("✅ Registration SUCCESSFUL!")
            try:
                result = response.json()
                print(f"🔑 Token: {result.get('token', 'N/A')}")
                print(f"👤 User ID: {result.get('user', {}).get('id', 'N/A')}")
            except:
                print("Could not parse JSON response")
        elif response.status_code == 400:
            print("❌ Registration FAILED - Validation Error")
            try:
                error = response.json()
                print(f"🚫 Error: {error}")
            except:
                print("Could not parse error JSON")
        else:
            print(f"❌ Registration FAILED - Unexpected status code")
            
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is Django running?")
    except requests.exceptions.Timeout:
        print("⏰ Request timed out")
    except Exception as e:
        print(f"💥 Unexpected error: {e}")
        import traceback
        traceback.print_exc()

except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Make sure requests library is installed: pip install requests")
except Exception as e:
    print(f"❌ Setup error: {e}")
    import traceback
    traceback.print_exc()

print("=" * 50)