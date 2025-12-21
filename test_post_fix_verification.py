#!/usr/bin/env python3
"""
Post-Fix Registration Verification Script
This script tests the registration after implementing the fix
"""

import requests
import json
import time
from datetime import datetime

# Backend configuration
BACKEND_URL = "http://localhost:8000"
API_BASE = f"{BACKEND_URL}/api"

class PostFixVerifier:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })

    def test_registration_with_fixed_fields(self):
        """Test registration with the fixed field names"""
        print("\n🔍 Testing registration with fixed field names...")
        
        timestamp = int(time.time())
        test_data = {
            "username": f"fixed_test_user_{timestamp}",
            "email": f"fixed_test_{timestamp}@example.com",
            "password": "TestPassword123!",
            "password_confirm": "TestPassword123!",  # Now matches backend expectation
            "first_name": "Fixed",
            "last_name": "Test",
            "user_type": "player"
        }
        
        try:
            print(f"   Test data: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ Registration SUCCESSFUL with fixed fields!")
                try:
                    data = response.json()
                    print(f"   Response: {json.dumps(data, indent=2)}")
                except:
                    print(f"   Response text: {response.text[:200]}")
                return True
            else:
                print(f"   ❌ Registration failed")
                try:
                    error_data = response.json()
                    print(f"   Error response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Response text: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"   ❌ Error: {e}")
            return False

    def run_verification(self):
        """Run verification test"""
        print("🚀 Starting Post-Fix Registration Verification")
        print("=" * 60)
        print(f"Timestamp: {datetime.now().isoformat()}")
        
        result = self.test_registration_with_fixed_fields()
        
        print("\n" + "=" * 60)
        print("📊 VERIFICATION RESULTS")
        print("=" * 60)
        
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status:<8} Registration with Fixed Fields")
        
        if result:
            print("\n🎉 Registration form fix is working correctly!")
        else:
            print("\n⚠️  Registration fix needs more work.")
            
        return result

if __name__ == "__main__":
    verifier = PostFixVerifier()
    verifier.run_verification()