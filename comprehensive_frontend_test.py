#!/usr/bin/env python3
"""
Comprehensive Frontend Registration Flow Test
This script simulates exactly what the frontend registration form does
"""

import requests
import json
import time
from datetime import datetime

# Frontend and Backend configuration
FRONTEND_URL = "http://localhost:8080"
BACKEND_URL = "http://localhost:8000"
API_BASE = f"{BACKEND_URL}/api"

class FrontendFlowTester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })

    def test_backend_connectivity(self):
        """Test if backend is accessible from frontend perspective"""
        print("\n🔍 Testing Backend Connectivity...")
        
        try:
            response = self.session.get(f"{API_BASE}/users/register/")
            print(f"   GET /users/register/ Status: {response.status_code}")
            
            # Test POST endpoint
            test_data = {
                "username": "connectivity_test",
                "email": "connectivity@test.com",
                "password": "TestPass123!",
                "password_confirm": "TestPass123!",
                "first_name": "Connectivity",
                "last_name": "Test",
                "user_type": "player"
            }
            
            response = self.session.post(f"{API_BASE}/users/register/", json=test_data)
            print(f"   POST /users/register/ Status: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ Backend is accessible and working")
                return True
            else:
                print(f"   ❌ Backend returned error: {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"   ❌ Backend connection failed: {e}")
            return False

    def test_frontend_backend_compatibility(self):
        """Test the exact flow the frontend uses"""
        print("\n🔍 Testing Frontend-Backend Compatibility...")
        
        timestamp = int(time.time())
        
        # Simulate what the frontend sends
        frontend_data = {
            "username": f"frontend_test_{timestamp}",
            "email": f"frontend_test_{timestamp}@example.com",
            "password": "TestPassword123!",
            "password_confirm": "TestPassword123!",  # Fixed field name
            "first_name": "Frontend",
            "last_name": "Test",
            "user_type": "player",
            "phone_number": ""  # Optional field
        }
        
        try:
            print(f"   Frontend data: {json.dumps(frontend_data, indent=2)}")
            response = self.session.post(f"{API_BASE}/users/register/", json=frontend_data)
            print(f"   Response Status: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ Frontend-Backend communication works!")
                try:
                    data = response.json()
                    print(f"   User created: {data.get('user', {}).get('username')}")
                    print(f"   Token received: {bool(data.get('token'))}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return True
            else:
                print(f"   ❌ Registration failed")
                try:
                    error_data = response.json()
                    print(f"   Error: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"   ❌ Error: {e}")
            return False

    def test_cors_issues(self):
        """Test for potential CORS issues"""
        print("\n🔍 Testing for CORS Issues...")
        
        try:
            # Test preflight request
            response = self.session.options(f"{API_BASE}/users/register/")
            print(f"   OPTIONS Status: {response.status_code}")
            
            # Check CORS headers
            cors_headers = {
                'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
                'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
                'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
            }
            
            print(f"   CORS Headers:")
            for header, value in cors_headers.items():
                print(f"     {header}: {value}")
            
            # If no CORS headers, this could be the issue
            if not any(cors_headers.values()):
                print("   ⚠️  No CORS headers detected - this could block frontend requests")
                return False
            else:
                print("   ✅ CORS headers present")
                return True
                
        except Exception as e:
            print(f"   ❌ CORS test failed: {e}")
            return False

    def test_auth_service_simulation(self):
        """Simulate the exact authService.register call"""
        print("\n🔍 Testing Auth Service Simulation...")
        
        timestamp = int(time.time())
        
        # This is exactly what authService.register sends
        userData = {
            "username": f"auth_test_{timestamp}",
            "email": f"auth_test_{timestamp}@example.com",
            "password": "TestPassword123!",
            "password_confirm": "TestPassword123!",
            "first_name": "Auth",
            "last_name": "Test",
            "user_type": "player"
        }
        
        try:
            print(f"   UserData being sent: {json.dumps(userData, indent=2)}")
            
            # This mimics authService.register exactly
            response = self.session.post(f"{API_BASE}/users/register/", userData)
            print(f"   AuthService simulation Status: {response.status_code}")
            
            if response.status_code in [200, 201]:
                print("   ✅ AuthService simulation successful!")
                
                # Simulate what authService.register does with response
                try:
                    data = response.json()
                    user = data.get('user')
                    token = data.get('token')
                    
                    if user and token:
                        print(f"   ✅ User object: {user.get('username')}")
                        print(f"   ✅ Token received: {bool(token)}")
                        return True
                    else:
                        print("   ❌ Missing user or token in response")
                        return False
                        
                except Exception as parse_error:
                    print(f"   ❌ Failed to parse response: {parse_error}")
                    return False
            else:
                print(f"   ❌ AuthService simulation failed")
                try:
                    error_data = response.json()
                    print(f"   Error response: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Raw response: {response.text[:200]}")
                return False
                
        except Exception as e:
            print(f"   ❌ AuthService simulation error: {e}")
            return False

    def run_comprehensive_tests(self):
        """Run all comprehensive tests"""
        print("🚀 Starting Comprehensive Frontend Flow Tests")
        print("=" * 70)
        print(f"Timestamp: {datetime.now().isoformat()}")
        print(f"Frontend URL: {FRONTEND_URL}")
        print(f"Backend URL: {BACKEND_URL}")
        
        tests = [
            ("Backend Connectivity", self.test_backend_connectivity),
            ("Frontend-Backend Compatibility", self.test_frontend_backend_compatibility),
            ("CORS Configuration", self.test_cors_issues),
            ("Auth Service Simulation", self.test_auth_service_simulation)
        ]
        
        results = []
        for test_name, test_func in tests:
            try:
                print(f"\n{'='*20} {test_name} {'='*20}")
                result = test_func()
                results.append((test_name, result))
            except Exception as e:
                print(f"\n❌ Test '{test_name}' failed with exception: {e}")
                results.append((test_name, False))
        
        print("\n" + "=" * 70)
        print("📊 COMPREHENSIVE TEST RESULTS")
        print("=" * 70)
        
        passed = 0
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status:<8} {test_name}")
            if result:
                passed += 1
        
        print(f"\nTotal: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("\n🎉 All tests passed! Frontend registration should work.")
            print("💡 If it still doesn't work, check:")
            print("   - Frontend build/compilation")
            print("   - Browser console for JavaScript errors")
            print("   - Network tab for request/response details")
        else:
            print(f"\n⚠️  {len(results) - passed} test(s) failed.")
            print("💡 These issues need to be resolved for frontend registration to work.")
            
        return passed == len(results)

if __name__ == "__main__":
    tester = FrontendFlowTester()
    tester.run_comprehensive_tests()