#!/usr/bin/env python3
"""
Detailed Registration Form Testing Script
This script will test various registration scenarios and log detailed information
"""

import requests
import json
import time
from datetime import datetime

# Backend configuration
BACKEND_URL = "http://localhost:8000"
API_BASE = f"{BACKEND_URL}/api"

class DetailedRegistrationTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        })

    def test_complete_valid_registration(self):
        """Test a complete valid registration"""
        print("\n🔍 Testing complete valid registration...")
        
        test_data = {
            "username": f"testuser{int(time.time())}",
            "email": f"test{int(time.time())}@example.com",
            "password": "TestPassword123!",
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            print(f"   Test data: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ Registration successful!")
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

    def test_missing_fields(self):
        """Test registration with missing required fields"""
        print("\n🔍 Testing missing fields validation...")
        
        # Test 1: Missing username
        test_data = {
            "email": f"test{int(time.time())}@example.com",
            "password": "TestPassword123!",
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            print(f"   Test 1 - Missing username: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            try:
                error_data = response.json()
                print(f"   Error response: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Response text: {response.text[:200]}")
                
        except Exception as e:
            print(f"   ❌ Error: {e}")

    def test_duplicate_username_specific(self):
        """Test duplicate username with proper data"""
        print("\n🔍 Testing duplicate username...")
        
        # First create a user
        timestamp = int(time.time())
        username = f"duplicate_test_{timestamp}"
        email = f"duplicate_test_{timestamp}@example.com"
        
        create_data = {
            "username": username,
            "email": email,
            "password": "TestPassword123!",
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            # Create user first
            print(f"   Creating user with username: {username}")
            response1 = self.session.post(f"{API_BASE}/users/register/", json=create_data)
            print(f"   Creation response: {response1.status_code}")
            
            # Now try to create same username again
            duplicate_data = {
                "username": username,  # Same username
                "email": f"different_{timestamp}@example.com",  # Different email
                "password": "TestPassword123!",
                "first_name": "Test",
                "last_name": "User2",
                "user_type": "player"
            }
            
            print(f"   Testing duplicate username with data: {json.dumps(duplicate_data, indent=2)}")
            response2 = self.session.post(f"{API_BASE}/users/register/", json=duplicate_data)
            print(f"   Duplicate test response: {response2.status_code}")
            
            try:
                error_data = response2.json()
                print(f"   Duplicate error response: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Response text: {response2.text[:200]}")
                
        except Exception as e:
            print(f"   ❌ Error: {e}")

    def test_duplicate_email_specific(self):
        """Test duplicate email with proper data"""
        print("\n🔍 Testing duplicate email...")
        
        timestamp = int(time.time())
        username1 = f"user1_{timestamp}"
        username2 = f"user2_{timestamp}"
        email = f"same_email_{timestamp}@example.com"
        
        # Create first user
        create_data1 = {
            "username": username1,
            "email": email,  # Same email
            "password": "TestPassword123!",
            "first_name": "Test",
            "last_name": "User1",
            "user_type": "player"
        }
        
        try:
            # Create first user
            print(f"   Creating user with email: {email}")
            response1 = self.session.post(f"{API_BASE}/users/register/", json=create_data1)
            print(f"   Creation response: {response1.status_code}")
            
            # Try to create with same email
            duplicate_data = {
                "username": username2,  # Different username
                "email": email,  # Same email
                "password": "TestPassword123!",
                "first_name": "Test",
                "last_name": "User2",
                "user_type": "player"
            }
            
            print(f"   Testing duplicate email with data: {json.dumps(duplicate_data, indent=2)}")
            response2 = self.session.post(f"{API_BASE}/users/register/", json=duplicate_data)
            print(f"   Duplicate test response: {response2.status_code}")
            
            try:
                error_data = response2.json()
                print(f"   Duplicate error response: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Response text: {response2.text[:200]}")
                
        except Exception as e:
            print(f"   ❌ Error: {e}")

    def test_invalid_email_format(self):
        """Test invalid email format"""
        print("\n🔍 Testing invalid email format...")
        
        test_data = {
            "username": f"testuser{int(time.time())}",
            "email": "invalid-email-format",
            "password": "TestPassword123!",
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            print(f"   Test data: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            try:
                error_data = response.json()
                print(f"   Error response: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Response text: {response.text[:200]}")
                
        except Exception as e:
            print(f"   ❌ Error: {e}")

    def test_weak_password(self):
        """Test weak password"""
        print("\n🔍 Testing weak password...")
        
        test_data = {
            "username": f"testuser{int(time.time())}",
            "email": f"test{int(time.time())}@example.com",
            "password": "123",  # Weak password
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        try:
            print(f"   Test data: {json.dumps(test_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   Status Code: {response.status_code}")
            
            try:
                error_data = response.json()
                print(f"   Error response: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Response text: {response.text[:200]}")
                
        except Exception as e:
            print(f"   ❌ Error: {e}")

    def run_all_tests(self):
        """Run all detailed tests"""
        print("🚀 Starting Detailed Registration Tests")
        print("=" * 60)
        print(f"Timestamp: {datetime.now().isoformat()}")
        print(f"Backend URL: {BACKEND_URL}")
        
        tests = [
            ("Complete Valid Registration", self.test_complete_valid_registration),
            ("Missing Fields Validation", self.test_missing_fields),
            ("Duplicate Username", self.test_duplicate_username_specific),
            ("Duplicate Email", self.test_duplicate_email_specific),
            ("Invalid Email Format", self.test_invalid_email_format),
            ("Weak Password", self.test_weak_password)
        ]
        
        for test_name, test_func in tests:
            try:
                print(f"\n{'='*20} {test_name} {'='*20}")
                test_func()
            except Exception as e:
                print(f"\n❌ Test '{test_name}' failed with exception: {e}")
                
        print("\n" + "=" * 60)
        print("🏁 Detailed Registration Tests Complete")

if __name__ == "__main__":
    tester = DetailedRegistrationTester()
    tester.run_all_tests()