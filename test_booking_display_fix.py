#!/usr/bin/env python3
"""
Test script to verify the booking display fix.
This script creates test bookings and verifies they appear in upcoming bookings.
"""

import requests
import json
import os
import sys
from datetime import datetime, timedelta

# Add the backend directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

def test_booking_display():
    """Test that upcoming bookings are displayed correctly."""
    base_url = "http://localhost:8000/api"
    
    # Test data
    test_user = {
        "username": "testuser",
        "password": "testpassword123",
        "email": "test@example.com",
        "first_name": "Test",
        "last_name": "User",
        "user_type": "player"
    }
    
    print("🚀 Starting booking display test...")
    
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
        
        # Step 3: Create bookings for today and future
        today = datetime.now().date()
        tomorrow = today + timedelta(days=1)
        next_week = today + timedelta(days=7)
        
        bookings_to_create = [
            {
                "pitch_id": pitch_id,
                "date": today.strftime('%Y-%m-%d'),
                "start_time": "10:00",
                "end_time": "11:00"
            },
            {
                "pitch_id": pitch_id,
                "date": tomorrow.strftime('%Y-%m-%d'),
                "start_time": "14:00",
                "end_time": "15:00"
            },
            {
                "pitch_id": pitch_id,
                "date": next_week.strftime('%Y-%m-%d'),
                "start_time": "16:00",
                "end_time": "17:00"
            }
        ]
        
        created_bookings = []
        
        for i, booking_data in enumerate(bookings_to_create):
            print(f"📅 Creating booking {i+1}/3 for {booking_data['date']}...")
            
            create_response = requests.post(
                f"{base_url}/bookings/",
                json=booking_data,
                headers=headers
            )
            
            if create_response.status_code == 201:
                booking = create_response.json()
                created_bookings.append(booking)
                print(f"✅ Created booking ID: {booking['id']} for {booking['date']}")
            else:
                print(f"❌ Failed to create booking: {create_response.text}")
                return False
        
        # Step 4: Test upcoming bookings API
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
            
            # Verify we have bookings for today and future
            expected_count = len(created_bookings)
            actual_count = len(upcoming_bookings)
            
            if actual_count >= expected_count:
                print(f"✅ SUCCESS: Found {actual_count} upcoming bookings (expected at least {expected_count})")
                print("🎉 Booking display fix is working correctly!")
                return True
            else:
                print(f"❌ FAILED: Expected at least {expected_count} bookings, found {actual_count}")
                return False
        else:
            print(f"❌ Failed to fetch upcoming bookings: {upcoming_response.text}")
            return False
            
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
    success = test_booking_display()
    sys.exit(0 if success else 1)