#!/usr/bin/env python3
"""
Registration Form Field Mismatch Test
This script tests the registration with the correct field names
"""

import requests
import json
import time
from datetime import datetime

# Backend configuration
BACKEND_URL = "http://localhost:8000"
API_BASE = f"{BACKEND_URL}/api"

class FieldMismatchTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })

    def test_with_correct_field_names(self):
        """Test registration with correct backend field names"""
        print("\n🔍 Testing registration with correct field names...")
        
        timestamp = int(time.time())
        test_data = {
            "username": f"testuser{timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "TestPassword123!",
            "password_confirm": "TestPassword123!",  # Backend expects this field name
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            print(f"   Test data: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ Registration SUCCESSFUL with correct field names!")
                try:
                    data = response.json()
                    print(f"   Response: {json.dumps(data, indent=2)}")
                except:
                    print(f"   Response text: {response.text[:200]}")
                return True
            else:
                print(f"   ❌ Registration still failed")
                try:
                    error_data = response.json()
                    print(f"   Error response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Response text: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"   ❌ Error: {e}")
            return False

    def test_with_frontend_field_names(self):
        """Test registration with frontend field names (should fail)"""
        print("\n🔍 Testing registration with frontend field names (confirmPassword)...")
        
        timestamp = int(time.time())
        test_data = {
            "username": f"testuser{timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "TestPassword123!",
            "confirmPassword": "TestPassword123!",  # Frontend sends this
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            print(f"   Test data: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ Registration successful (unexpected)")
                return True
            else:
                print(f"   ❌ Registration failed (expected)")
                try:
                    error_data = response.json()
                    print(f"   Error response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Response text: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"   ❌ Error: {e}")
            return False

    def run_field_mismatch_tests(self):
        """Run field mismatch tests"""
        print("🚀 Starting Field Mismatch Tests")
        print("=" * 60)
        print(f"Timestamp: {datetime.now().isoformat()}")
        
        # Test 1: Frontend field names (should fail)
        self.test_with_frontend_field_names()
        
        # Test 2: Backend field names (should succeed)
        self.test_with_correct_field_names()
        
        print("\n" + "=" * 60)
        print("🏁 Field Mismatch Tests Complete")

if __name__ == "__main__":
    tester = FieldMismatchTester()
    tester.run_field_mismatch_tests()