#!/usr/bin/env python3
"""
Simple validation script to check if the booking cancellation fix works.
This checks the browser console logs to see if the filtering is working correctly.
"""

import os
import sys
import django

# Add the backend directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kickzone.settings')
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
from kickzone_app.models import Pitch, PitchAvailability, Booking
from datetime import datetime, timedelta

User = get_user_model()

def validate_cancellation_fix():
    """Test that cancelled bookings are properly filtered"""
    print("🔍 Validating Booking Cancellation Fix")
    print("=" * 50)
    
    client = Client()
    
    # Create test data
    test_user, _ = User.objects.get_or_create(
        username='testuser',
        defaults={
            'email': 'test@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'user_type': 'player'
        }
    )
    test_user.set_password('testpass123')
    test_user.save()
    
    # Create pitch owner
    owner, _ = User.objects.get_or_create(
        username='pitchowner',
        defaults={
            'email': 'owner@example.com',
            'first_name': 'Pitch',
            'last_name': 'Owner',
            'user_type': 'owner'
        }
    )
    owner.set_password('testpass123')
    owner.save()
    
    # Create test pitch
    test_pitch, _ = Pitch.objects.get_or_create(
        name='Test Pitch',
        defaults={
            'location': 'Test Location',
            'price_per_hour': 50.00,
            'owner': owner,
            'description': 'Test pitch for validation'
        }
    )
    
    # Create availability
    tomorrow = (datetime.now() + timedelta(days=1)).date()
    day_of_week = tomorrow.weekday()
    
    PitchAvailability.objects.get_or_create(
        pitch=test_pitch,
        day_of_week=day_of_week,
        defaults={
            'is_available': True,
            'opening_time': datetime.strptime('08:00', '%H:%M').time(),
            'closing_time': datetime.strptime('22:00', '%H:%M').time()
        }
    )
    
    # Create test booking
    start_time = datetime.strptime('10:00', '%H:%M').time()
    end_time = datetime.strptime('11:00', '%H:%M').time()
    
    test_booking = Booking.objects.create(
        pitch=test_pitch,
        player=test_user,
        date=tomorrow,
        start_time=start_time,
        end_time=end_time,
        total_price=50.00,
        status='confirmed'
    )
    
    print(f"✅ Created test booking ID: {test_booking.id}")
    
    # Authenticate
    response = client.post('/api/users/login/', {
        'username': 'testuser',
        'password': 'testpass123'
    }, content_type='application/json')
    
    if response.status_code != 200:
        print("❌ Authentication failed")
        return False
    
    print("✅ Authentication successful")
    
    # Test 1: Check initial upcoming bookings (should include the booking)
    today = datetime.now().strftime('%Y-%m-%d')
    response = client.get('/api/bookings/', {
        'date__gt': today,
        'status__in': 'pending,confirmed'
    })
    
    if response.status_code == 200:
        upcoming_bookings = response.json()
        booking_found = any(b['id'] == test_booking.id for b in upcoming_bookings)
        
        if booking_found:
            print("✅ Test booking correctly appears in upcoming bookings")
        else:
            print("❌ Test booking not found in upcoming bookings")
            return False
    else:
        print(f"❌ Failed to get upcoming bookings: {response.status_code}")
        return False
    
    # Test 2: Cancel the booking
    response = client.post(f'/api/bookings/{test_booking.id}/cancel/', content_type='application/json')
    
    if response.status_code == 200:
        print("✅ Booking cancelled successfully")
        
        # Refresh booking from database
        test_booking.refresh_from_db()
        
        if test_booking.status == 'cancelled':
            print("✅ Booking status updated to 'cancelled'")
        else:
            print(f"❌ Booking status is {test_booking.status}, expected 'cancelled'")
            return False
    else:
        print(f"❌ Failed to cancel booking: {response.status_code}")
        print(response.content.decode())
        return False
    
    # Test 3: Check upcoming bookings again (should NOT include cancelled booking)
    response = client.get('/api/bookings/', {
        'date__gt': today,
        'status__in': 'pending,confirmed'
    })
    
    if response.status_code == 200:
        upcoming_bookings_after_cancel = response.json()
        cancelled_booking_found = any(b['id'] == test_booking.id for b in upcoming_bookings_after_cancel)
        
        if not cancelled_booking_found:
            print("✅ Cancelled booking correctly excluded from upcoming bookings")
        else:
            print("❌ Cancelled booking still appears in upcoming bookings")
            print("Upcoming bookings after cancellation:", upcoming_bookings_after_cancel)
            return False
    else:
        print(f"❌ Failed to get upcoming bookings after cancellation: {response.status_code}")
        return False
    
    # Test 4: Check cancelled bookings (should include the booking)
    response = client.get('/api/bookings/', {
        'status': 'cancelled'
    })
    
    if response.status_code == 200:
        cancelled_bookings = response.json()
        test_booking_in_cancelled = any(b['id'] == test_booking.id for b in cancelled_bookings)
        
        if test_booking_in_cancelled:
            print("✅ Cancelled booking correctly appears in cancelled bookings list")
        else:
            print("❌ Cancelled booking not found in cancelled bookings list")
            return False
    else:
        print(f"❌ Failed to get cancelled bookings: {response.status_code}")
        return False
    
    print("\n" + "=" * 50)
    print("🎉 BOOKING CANCELLATION FIX VALIDATION PASSED!")
    print("\n✅ All tests passed:")
    print("  • Booking created and appears in upcoming list")
    print("  • Cancellation works successfully")
    print("  • Cancelled booking excluded from upcoming list")
    print("  • Cancelled booking appears in cancelled list")
    print("\n🔧 The filtering logic is working correctly!")
    
    # Cleanup
    try:
        test_booking.delete()
        print("\n🧹 Test data cleaned up")
    except:
        print("\n⚠️ Could not clean up test data")
    
    return True

if __name__ == "__main__":
    success = validate_cancellation_fix()
    if not success:
        sys.exit(1)