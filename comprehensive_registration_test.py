#!/usr/bin/env python3
"""
Comprehensive Registration Form Test
Tests the complete registration flow including frontend validation, backend processing, and error handling
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:8000"
API_BASE = f"{BACKEND_URL}/api"

class ComprehensiveRegistrationTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'User-Agent': 'RegistrationFormTester/1.0'
        })

    def test_frontend_validation_scenarios(self):
        """Test scenarios that should be caught by frontend validation"""
        print("\n🧪 Testing Frontend Validation Scenarios...")
        
        test_cases = [
            {
                "name": "Valid Registration Data",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TestPassword123",
                    "password_confirm": "TestPassword123",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 201,
                "should_succeed": True
            },
            {
                "name": "Weak Password (too simple)",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "password",
                    "password_confirm": "password",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Password Missing Uppercase",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "testpassword123",
                    "password_confirm": "testpassword123",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Password Missing Lowercase",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TESTPASSWORD123",
                    "password_confirm": "TESTPASSWORD123",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Password Missing Numbers",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TestPassword",
                    "password_confirm": "TestPassword",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Password Too Short",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "Pass1",
                    "password_confirm": "Pass1",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Passwords Don't Match",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TestPassword123",
                    "password_confirm": "TestPassword456",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Invalid Email Format",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": "invalid-email",
                    "password": "TestPassword123",
                    "password_confirm": "TestPassword123",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Invalid Username (special characters)",
                "data": {
                    "username": "test@user",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TestPassword123",
                    "password_confirm": "TestPassword123",
                    "first_name": "Test",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Invalid First Name (numbers)",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TestPassword123",
                    "password_confirm": "TestPassword123",
                    "first_name": "Test123",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            },
            {
                "name": "Missing Required Fields",
                "data": {
                    "username": f"testuser_{int(time.time())}",
                    "email": f"test{int(time.time())}@example.com",
                    "password": "TestPassword123",
                    "password_confirm": "TestPassword123",
                    "first_name": "",
                    "last_name": "User",
                    "user_type": "player"
                },
                "expected_status": 400,
                "should_succeed": False
            }
        ]
        
        results = []
        for test_case in test_cases:
            print(f"   Testing: {test_case['name']}")
            try:
                response = self.session.post(f"{API_BASE}/users/register/", json=test_case['data'])
                
                if test_case['should_succeed']:
                    if response.status_code == test_case['expected_status']:
                        print(f"   ✅ {test_case['name']}: PASS")
                        results.append((test_case['name'], True))
                    else:
                        print(f"   ❌ {test_case['name']}: FAIL - Expected {test_case['expected_status']}, got {response.status_code}")
                        print(f"   Response: {response.text[:200]}")
                        results.append((test_case['name'], False))
                else:
                    if response.status_code == test_case['expected_status']:
                        print(f"   ✅ {test_case['name']}: PASS - Correctly rejected")
                        results.append((test_case['name'], True))
                    else:
                        print(f"   ❌ {test_case['name']}: FAIL - Expected {test_case['expected_status']}, got {response.status_code}")
                        print(f"   Response: {response.text[:200]}")
                        results.append((test_case['name'], False))
                        
            except Exception as e:
                print(f"   ❌ {test_case['name']}: ERROR - {e}")
                results.append((test_case['name'], False))
        
        return results

    def test_duplicate_handling(self):
        """Test duplicate username and email handling"""
        print("\n🔄 Testing Duplicate Handling...")
        
        # First registration
        unique_id = int(time.time())
        test_data = {
            "username": f"duplicate_test_{unique_id}",
            "email": f"duplicate_{unique_id}@example.com",
            "password": "TestPassword123",
            "password_confirm": "TestPassword123",
            "first_name": "Duplicate",
            "last_name": "Test",
            "user_type": "player"
        }
        
        try:
            # First registration should succeed
            response1 = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            if response1.status_code in [200, 201]:
                print("   ✅ First registration successful")
            else:
                print(f"   ❌ First registration failed: {response1.status_code}")
                return [("Duplicate Test Setup", False)]
            
            # Second registration with same username should fail
            test_data['email'] = f"different_{unique_id}@example.com"
            response2 = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            if response2.status_code == 400:
                print("   ✅ Duplicate username correctly rejected")
                username_test = True
            else:
                print(f"   ❌ Duplicate username not rejected: {response2.status_code}")
                username_test = False
            
            # Third registration with same email should fail
            test_data['username'] = f"different_user_{unique_id}"
            test_data['email'] = f"duplicate_{unique_id}@example.com"
            response3 = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            if response3.status_code == 400:
                print("   ✅ Duplicate email correctly rejected")
                email_test = True
            else:
                print(f"   ❌ Duplicate email not rejected: {response3.status_code}")
                email_test = False
            
            return [
                ("Duplicate Username Handling", username_test),
                ("Duplicate Email Handling", email_test)
            ]
            
        except Exception as e:
            print(f"   ❌ Duplicate test error: {e}")
            return [("Duplicate Handling", False)]

    def test_case_sensitivity(self):
        """Test username case handling"""
        print("\n🔤 Testing Case Sensitivity...")
        
        unique_id = int(time.time())
        
        # Test with mixed case username
        test_data = {
            "username": f"CaseTest_{unique_id}",
            "email": f"case_{unique_id}@example.com",
            "password": "TestPassword123",
            "password_confirm": "TestPassword123",
            "first_name": "Case",
            "last_name": "Test",
            "user_type": "player"
        }
        
        try:
            # Register with mixed case
            response1 = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            if response1.status_code in [200, 201]:
                print("   ✅ Mixed case username registration successful")
                
                # Try to login with lowercase
                login_data = {
                    "username": test_data['username'].lower(),
                    "password": test_data['password']
                }
                response2 = self.session.post(f"{API_BASE}/users/login/", json=login_data)
                if response2.status_code == 200:
                    print("   ✅ Login with lowercase username successful")
                    return [("Case Sensitivity Handling", True)]
                else:
                    print(f"   ❌ Login with lowercase failed: {response2.status_code}")
                    return [("Case Sensitivity Handling", False)]
            else:
                print(f"   ❌ Mixed case registration failed: {response1.status_code}")
                print(f"   Response: {response1.text[:200]}")
                return [("Case Sensitivity Handling", False)]
                
        except Exception as e:
            print(f"   ❌ Case sensitivity test error: {e}")
            return [("Case Sensitivity", False)]

    def test_error_response_format(self):
        """Test that error responses are properly formatted for frontend parsing"""
        print("\n📋 Testing Error Response Format...")
        
        # Test with invalid data to trigger validation errors
        invalid_data = {
            "username": "",
            "email": "invalid-email",
            "password": "123",
            "first_name": "",
            "last_name": "Test",
            "user_type": "player"
        }
        
        try:
            response = self.session.post(f"{API_BASE}/users/register/", json=invalid_data)
            if response.status_code == 400:
                try:
                    error_data = response.json()
                    print("   ✅ Error response is valid JSON")
                    
                    # Check if error has expected structure
                    if 'error' in error_data:
                        print("   ✅ Error structure contains 'error' field")
                        error = error_data['error']
                        
                        if 'code' in error:
                            print(f"   ✅ Error code: {error['code']}")
                        if 'message' in error:
                            print(f"   ✅ Error message: {error['message']}")
                        if 'field' in error:
                            print(f"   ✅ Error field: {error['field']}")
                        if 'details' in error:
                            print(f"   ✅ Error details: {len(error['details'])} items")
                        
                        return [("Error Response Format", True)]
                    else:
                        print("   ⚠️  Error response doesn't have 'error' field")
                        print(f"   Response structure: {list(error_data.keys())}")
                        return [("Error Response Format", False)]
                        
                except json.JSONDecodeError:
                    print("   ❌ Error response is not valid JSON")
                    return [("Error Response Format", False)]
            else:
                print(f"   ❌ Expected 400 status, got {response.status_code}")
                return [("Error Response Format", False)]
                
        except Exception as e:
            print(f"   ❌ Error format test error: {e}")
            return [("Error Response Format", False)]

    def run_all_tests(self):
        """Run all comprehensive registration tests"""
        print("🚀 Starting Comprehensive Registration Form Tests")
        print("=" * 60)
        print(f"Timestamp: {datetime.now().isoformat()}")
        print(f"Backend URL: {BACKEND_URL}")
        
        all_results = []
        
        # Run all test categories
        test_categories = [
            ("Frontend Validation", self.test_frontend_validation_scenarios),
            ("Duplicate Handling", self.test_duplicate_handling),
            ("Case Sensitivity", self.test_case_sensitivity),
            ("Error Response Format", self.test_error_response_format)
        ]
        
        for category_name, test_func in test_categories:
            try:
                results = test_func()
                all_results.extend(results)
            except Exception as e:
                print(f"\n❌ Test category '{category_name}' failed with exception: {e}")
                all_results.append((category_name, False))
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 COMPREHENSIVE TEST RESULTS SUMMARY")
        print("=" * 60)
        
        passed = 0
        for test_name, result in all_results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status:<8} {test_name}")
            if result:
                passed += 1
        
        print(f"\nTotal: {passed}/{len(all_results)} tests passed")
        
        if passed == len(all_results):
            print("\n🎉 All tests passed! Registration form is working correctly.")
        else:
            print(f"\n⚠️  {len(all_results) - passed} test(s) failed. Check issues above.")
            
        return passed == len(all_results)

if __name__ == "__main__":
    tester = ComprehensiveRegistrationTester()
    success = tester.run_all_tests()
    exit(0 if success else 1)