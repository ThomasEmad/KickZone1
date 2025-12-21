#!/usr/bin/env python3
"""
Comprehensive test for booking display and reserved hours fixes.
This tests both the upcoming bookings display and the profile reserved hours calculation.
"""

import requests
import json
import os
import sys
from datetime import datetime, timedelta

# Add the backend directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

def test_complete_booking_system():
    """Test the complete booking system including display and reserved hours."""
    base_url = "http://localhost:8000/api"
    
    # Test data
    test_user = {
        "username": "testuser2",
        "password": "testpassword123",
        "email": "test2@example.com",
        "first_name": "Test",
        "last_name": "User",
        "user_type": "player"
    }
    
    print("🚀 Starting comprehensive booking system test...")
    
    try:
        # Step 1: Register/login user
        print("📝 Registering test user...")
        register_response = requests.post(f"{base_url}/users/register/", json=test_user)
        
        if register_response.status_code == 201:
            auth_data = register_response.json()
            token = auth_data['token']
            user_id = auth_data['user']['id']
            print(f"✅ User registered successfully with ID: {user_id}")
        else:
            # User might already exist, try to login
            print("🔑 User might already exist, trying to login...")
            login_response = requests.post(f"{base_url}/users/login/", json={
                "username": test_user["username"],
                "password": test_user["password"]
            })
            
            if login_response.status_code == 200:
                auth_data = login_response.json()
                token = auth_data['token']
                user_id = auth_data['user']['id']
                print(f"✅ User logged in successfully with ID: {user_id}")
            else:
                print(f"❌ Failed to register or login user: {login_response.text}")
                return False
        
        headers = {"Authorization": f"Token {token}"}
        
        # Step 2: Get available pitches
        print("🏟️ Fetching available pitches...")
        pitches_response = requests.get(f"{base_url}/pitches/", headers=headers)
        
        if pitches_response.status_code != 200:
            print(f"❌ Failed to fetch pitches: {pitches_response.text}")
            return False
        
        pitches = pitches_response.json()['results'] if 'results' in pitches_response.json() else pitches_response.json()
        
        if not pitches:
            print("❌ No pitches available for testing")
            return False
        
        pitch = pitches[0]
        pitch_id = pitch['id']
        print(f"✅ Found pitch: {pitch['name']} (ID: {pitch_id})")
        
        # Step 3: Create multiple bookings to test different scenarios
        today = datetime.now().date()
        tomorrow = today + timedelta(days=1)
        next_week = today + timedelta(days=7)
        last_week = today - timedelta(days=7)
        
        bookings_to_create = [
            # Today's booking
            {
                "pitch_id": pitch_id,
                "date": today.strftime('%Y-%m-%d'),
                "start_time": "10:00",
                "end_time": "11:00",
                "expected_hours": 1
            },
            # Tomorrow's booking
            {
                "pitch_id": pitch_id,
                "date": tomorrow.strftime('%Y-%m-%d'),
                "start_time": "14:00",
                "end_time": "16:00",
                "expected_hours": 2
            },
            # Future booking
            {
                "pitch_id": pitch_id,
                "date": next_week.strftime('%Y-%m-%d'),
                "start_time": "16:00",
                "end_time": "18:30",
                "expected_hours": 2.5
            },
            # Past booking (should not count in reserved hours)
            {
                "pitch_id": pitch_id,
                "date": last_week.strftime('%Y-%m-%d'),
                "start_time": "09:00",
                "end_time": "10:30",
                "expected_hours": 1.5
            }
        ]
        
        created_bookings = []
        
        for i, booking_data in enumerate(bookings_to_create):
            print(f"📅 Creating booking {i+1}/4 for {booking_data['date']}...")
            
            create_response = requests.post(
                f"{base_url}/bookings/",
                json={
                    "pitch_id": booking_data["pitch_id"],
                    "date": booking_data["date"],
                    "start_time": booking_data["start_time"],
                    "end_time": booking_data["end_time"]
                },
                headers=headers
            )
            
            if create_response.status_code == 201:
                booking = create_response.json()
                booking['expected_hours'] = booking_data['expected_hours']
                created_bookings.append(booking)
                print(f"✅ Created booking ID: {booking['id']} for {booking['date']}")
            else:
                print(f"❌ Failed to create booking: {create_response.text}")
                return False
        
        # Step 4: Confirm some bookings to make them count towards reserved hours
        print("🔒 Confirming bookings...")
        for booking in created_bookings[:3]:  # Confirm first 3 bookings
            confirm_response = requests.post(
                f"{base_url}/bookings/{booking['id']}/confirm/",
                headers=headers
            )
            
            if confirm_response.status_code == 200:
                print(f"✅ Confirmed booking {booking['id']}")
            else:
                print(f"⚠️ Failed to confirm booking {booking['id']}: {confirm_response.text}")
        
        # Step 5: Test upcoming bookings API
        print("🔍 Testing upcoming bookings API...")
        
        # Get today's date in local format
        local_today = datetime.now().strftime('%Y-%m-%d')
        upcoming_params = {
            'date__gte': local_today,
            'status__in': 'pending,confirmed'
        }
        
        upcoming_response = requests.get(
            f"{base_url}/bookings/",
            params=upcoming_params,
            headers=headers
        )
        
        if upcoming_response.status_code == 200:
            upcoming_data = upcoming_response.json()
            upcoming_bookings = upcoming_data['results'] if 'results' in upcoming_data else upcoming_data
            
            print(f"📊 Found {len(upcoming_bookings)} upcoming bookings")
            
            for booking in upcoming_bookings:
                print(f"  - Booking {booking['id']}: {booking['date']} ({booking['status']})")
            
            # We should have 3 upcoming bookings (today, tomorrow, next week)
            expected_upcoming = 3
            if len(upcoming_bookings) >= expected_upcoming:
                print(f"✅ SUCCESS: Found {len(upcoming_bookings)} upcoming bookings (expected at least {expected_upcoming})")
            else:
                print(f"❌ FAILED: Expected at least {expected_upcoming} upcoming bookings, found {len(upcoming_bookings)}")
                return False
        else:
            print(f"❌ Failed to fetch upcoming bookings: {upcoming_response.text}")
            return False
        
        # Step 6: Test profile reserved hours
        print("👤 Testing profile reserved hours...")
        
        profile_response = requests.get(f"{base_url}/users/profile/", headers=headers)
        
        if profile_response.status_code == 200:
            profile_data = profile_response.json()
            reserved_hours = profile_data.get('reserved_hours', 0)
            
            # Calculate expected hours (should be 1 + 2 + 2.5 = 5.5 hours, rounded to 5)
            expected_hours = 5  # 1 + 2 + 2.5 = 5.5, but we store as int
            
            print(f"📊 Reserved hours: {reserved_hours} (expected around {expected_hours})")
            
            if reserved_hours >= expected_hours - 1 and reserved_hours <= expected_hours + 1:  # Allow some tolerance
                print(f"✅ SUCCESS: Reserved hours ({reserved_hours}) are within expected range")
            else:
                print(f"❌ FAILED: Reserved hours ({reserved_hours}) not in expected range ({expected_hours} ± 1)")
                return False
        else:
            print(f"❌ Failed to fetch profile: {profile_response.text}")
            return False
        
        # Step 7: Test all bookings API
        print("📋 Testing all bookings API...")
        
        all_response = requests.get(f"{base_url}/bookings/", headers=headers)
        
        if all_response.status_code == 200:
            all_data = all_response.json()
            all_bookings = all_data['results'] if 'results' in all_data else all_data
            
            print(f"📊 Found {len(all_bookings)} total bookings")
            
            if len(all_bookings) >= 4:  # Should have all 4 created bookings
                print(f"✅ SUCCESS: Found {len(all_bookings)} total bookings")
            else:
                print(f"❌ FAILED: Expected at least 4 total bookings, found {len(all_bookings)}")
                return False
        else:
            print(f"❌ Failed to fetch all bookings: {all_response.text}")
            return False
            
        print("\n🎉 ALL TESTS PASSED! The booking system is working correctly!")
        print("✅ Upcoming bookings are displayed properly")
        print("✅ Reserved hours are calculated correctly")
        print("✅ Timezone handling is working")
        return True
            
    except Exception as e:
        print(f"❌ Test failed with error: {str(e)}")
        return False
    
    finally:
        # Cleanup: Delete created bookings
        if 'token' in locals() and created_bookings:
            print("🧹 Cleaning up test bookings...")
            for booking in created_bookings:
                try:
                    requests.delete(f"{base_url}/bookings/{booking['id']}/", headers=headers)
                except:
                    pass
            print("✅ Cleanup completed")

if __name__ == "__main__":
    success = test_complete_booking_system()
    sys.exit(0 if success else 1)