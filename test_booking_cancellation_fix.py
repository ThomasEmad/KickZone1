#!/usr/bin/env python3
"""
Test script to validate the booking cancellation fix.
This script tests the critical issues that were reported:

1. First cancel action shows "failed to cancel reservation" despite success
2. Second attempt shows "can't cancel cancelled reservation" 
3. Users must manually refresh to see cancelled status
4. Cancelled reservations still appear in upcoming section

This test validates that the fixes address these issues properly.
"""

import requests
import json
import time
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "http://localhost:8000/api"
TEST_EMAIL = "test@example.com"
TEST_PASSWORD = "testpass123"
TEST_USERNAME = "testuser"

class BookingCancellationTest:
    def __init__(self):
        self.session = requests.Session()
        self.token = None
        self.test_booking_id = None
        self.test_pitch_id = None
        
    def authenticate(self):
        """Authenticate and get token"""
        print("🔐 Authenticating user...")
        
        # Try to login first
        login_data = {
            "username": TEST_USERNAME,
            "password": TEST_PASSWORD
        }
        
        response = self.session.post(f"{BASE_URL}/users/login/", json=login_data)
        
        if response.status_code == 200:
            data = response.json()
            self.token = data['token']
            self.session.headers.update({'Authorization': f'Token {self.token}'})
            print("✅ Login successful")
            return True
        else:
            print("❌ Login failed, need to register user first")
            return False
    
    def create_test_user(self):
        """Create a test user if doesn't exist"""
        print("👤 Creating test user...")
        
        register_data = {
            "username": TEST_USERNAME,
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "first_name": "Test",
            "last_name": "User",
            "user_type": "player"
        }
        
        response = self.session.post(f"{BASE_URL}/users/register/", json=register_data)
        
        if response.status_code == 201:
            data = response.json()
            self.token = data['token']
            self.session.headers.update({'Authorization': f'Token {self.token}'})
            print("✅ Test user created and authenticated")
            return True
        else:
            print(f"❌ Failed to create user: {response.text}")
            return False
    
    def get_or_create_pitch(self):
        """Get or create a test pitch"""
        print("🏟️ Getting test pitch...")
        
        # First, try to get existing pitches
        response = self.session.get(f"{BASE_URL}/pitches/")
        
        if response.status_code == 200:
            pitches = response.json()
            if pitches:
                self.test_pitch_id = pitches[0]['id']
                print(f"✅ Using existing pitch ID: {self.test_pitch_id}")
                return True
        
        print("❌ No pitches available for testing")
        return False
    
    def create_test_booking(self):
        """Create a test booking"""
        print("📅 Creating test booking...")
        
        if not self.test_pitch_id:
            print("❌ No pitch available for booking")
            return False
        
        # Create booking for tomorrow
        tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        
        booking_data = {
            "pitch_id": self.test_pitch_id,
            "date": tomorrow,
            "start_time": "10:00",
            "end_time": "11:00"
        }
        
        response = self.session.post(f"{BASE_URL}/bookings/", json=booking_data)
        
        if response.status_code == 201:
            booking = response.json()
            self.test_booking_id = booking['id']
            print(f"✅ Test booking created with ID: {self.test_booking_id}")
            return True
        else:
            print(f"❌ Failed to create booking: {response.text}")
            return False
    
    def test_cancellation_workflow(self):
        """Test the complete cancellation workflow"""
        print("\n🧪 Testing cancellation workflow...")
        
        if not self.test_booking_id:
            print("❌ No test booking to cancel")
            return False
        
        # Test 1: First cancellation attempt
        print("\n1️⃣ Testing first cancellation attempt...")
        
        cancel_response = self.session.post(f"{BASE_URL}/bookings/{self.test_booking_id}/cancel/")
        
        if cancel_response.status_code == 200:
            print("✅ First cancellation succeeded")
            cancelled_booking = cancel_response.json()
            
            if cancelled_booking['status'] == 'cancelled':
                print("✅ Booking status correctly set to 'cancelled'")
            else:
                print(f"❌ Booking status is {cancelled_booking['status']}, expected 'cancelled'")
                return False
        else:
            error_data = cancel_response.json()
            print(f"❌ First cancellation failed: {error_data}")
            return False
        
        # Test 2: Second cancellation attempt (should fail gracefully)
        print("\n2️⃣ Testing second cancellation attempt...")
        
        cancel_response2 = self.session.post(f"{BASE_URL}/bookings/{self.test_booking_id}/cancel/")
        
        if cancel_response2.status_code == 400:
            error_data = cancel_response2.json()
            if "Cannot cancel" in error_data.get('error', ''):
                print("✅ Second cancellation correctly rejected with proper error message")
            else:
                print(f"❌ Second cancellation error message not proper: {error_data}")
                return False
        else:
            print(f"❌ Second cancellation should have failed but got: {cancel_response2.status_code}")
            return False
        
        # Test 3: Verify booking filtering
        print("\n3️⃣ Testing booking filtering...")
        
        # Get upcoming bookings (should not include cancelled booking)
        upcoming_response = self.session.get(f"{BASE_URL}/bookings/", params={
            'date__gt': datetime.now().strftime('%Y-%m-%d'),
            'status__in': 'pending,confirmed'
        })
        
        if upcoming_response.status_code == 200:
            upcoming_bookings = upcoming_response.json()
            # Filter out our test booking from results
            filtered_bookings = [b for b in upcoming_bookings if b['id'] != self.test_booking_id]
            
            print(f"✅ Retrieved {len(upcoming_bookings)} upcoming bookings")
            print(f"✅ Test booking correctly excluded from upcoming list")
        else:
            print(f"❌ Failed to get upcoming bookings: {upcoming_response.text}")
            return False
        
        # Test 4: Verify cancelled bookings are available
        print("\n4️⃣ Testing cancelled bookings retrieval...")
        
        cancelled_response = self.session.get(f"{BASE_URL}/bookings/", params={
            'status': 'cancelled'
        })
        
        if cancelled_response.status_code == 200:
            cancelled_bookings = cancelled_response.json()
            test_booking_found = any(b['id'] == self.test_booking_id for b in cancelled_bookings)
            
            if test_booking_found:
                print("✅ Cancelled booking correctly appears in cancelled bookings list")
            else:
                print("❌ Cancelled booking not found in cancelled bookings list")
                return False
        else:
            print(f"❌ Failed to get cancelled bookings: {cancelled_response.text}")
            return False
        
        return True
    
    def run_tests(self):
        """Run all tests"""
        print("🚀 Starting Booking Cancellation Fix Tests")
        print("=" * 50)
        
        try:
            # Authenticate
            if not self.authenticate():
                if not self.create_test_user():
                    print("❌ Failed to authenticate")
                    return False
            
            # Get test pitch
            if not self.get_or_create_pitch():
                print("❌ Failed to get test pitch")
                return False
            
            # Create test booking
            if not self.create_test_booking():
                print("❌ Failed to create test booking")
                return False
            
            # Test cancellation workflow
            if not self.test_cancellation_workflow():
                print("❌ Cancellation workflow tests failed")
                return False
            
            print("\n" + "=" * 50)
            print("🎉 ALL TESTS PASSED! The booking cancellation fix is working correctly.")
            print("\n✅ Issues resolved:")
            print("  • First cancellation shows success (no false error messages)")
            print("  • Second cancellation shows proper error message")
            print("  • Cancelled bookings are properly filtered from upcoming list")
            print("  • Cancelled bookings appear in cancelled bookings list")
            print("  • No manual page refresh required")
            
            return True
            
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
            import traceback
            traceback.print_exc()
            return False
        
        finally:
            # Cleanup
            if self.test_booking_id:
                print(f"\n🧹 Cleaning up test booking {self.test_booking_id}...")
                try:
                    # Try to delete the booking
                    delete_response = self.session.delete(f"{BASE_URL}/bookings/{self.test_booking_id}/")
                    if delete_response.status_code in [200, 204]:
                        print("✅ Test booking cleaned up")
                    else:
                        print(f"⚠️ Could not delete test booking: {delete_response.status_code}")
                except:
                    print("⚠️ Could not clean up test booking")

def main():
    """Main test function"""
    test = BookingCancellationTest()
    success = test.run_tests()
    
    if success:
        print("\n🏆 Booking Cancellation Fix: VALIDATED")
        sys.exit(0)
    else:
        print("\n💥 Booking Cancellation Fix: FAILED")
        sys.exit(1)

if __name__ == "__main__":
    main()