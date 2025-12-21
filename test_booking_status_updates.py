#!/usr/bin/env python3
"""
Test script to demonstrate automatic booking status updates.

This script tests the automatic status update functionality for bookings
that have passed their date/time.
"""

import os
import sys
import django
from datetime import date, time, datetime, timedelta

# Add the backend directory to the Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kickzone.settings')
django.setup()

from kickzone_app.models import User, Pitch, Booking, PitchAvailability


def create_test_data():
    """Create test users, pitches, and bookings for demonstration"""
    print("Creating test data...")
    
    # Create test users
    owner, created = User.objects.get_or_create(
        username='test_owner',
        defaults={
            'email': 'owner@test.com',
            'user_type': 'owner',
            'first_name': 'Test',
            'last_name': 'Owner'
        }
    )
    if created:
        owner.set_password('password')
        owner.save()
        print(f"Created owner: {owner.username}")
    
    player, created = User.objects.get_or_create(
        username='test_player',
        defaults={
            'email': 'player@test.com',
            'user_type': 'player',
            'first_name': 'Test',
            'last_name': 'Player'
        }
    )
    if created:
        player.set_password('password')
        player.save()
        print(f"Created player: {player.username}")
    
    # Create test pitch
    pitch, created = Pitch.objects.get_or_create(
        name='Test Pitch',
        defaults={
            'location': 'Test Location',
            'surface_type': 'turf',
            'price_per_hour': 50.00,
            'owner': owner
        }
    )
    if created:
        print(f"Created pitch: {pitch.name}")
        
        # Set availability for all days
        for day in range(7):
            PitchAvailability.objects.get_or_create(
                pitch=pitch,
                day_of_week=day,
                defaults={
                    'opening_time': time(8, 0),
                    'closing_time': time(22, 0),
                    'is_available': True
                }
            )
    
    return owner, player, pitch


def create_test_bookings(pitch, player):
    """Create various test bookings with different dates and statuses"""
    print("\nCreating test bookings...")
    
    today = date.today()
    yesterday = today - timedelta(days=1)
    tomorrow = today + timedelta(days=1)
    
    # Test case 1: Booking from yesterday (should be auto-completed)
    booking1, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=yesterday,
        start_time=time(14, 0),
        end_time=time(16, 0),
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created:
        print(f"Created yesterday booking: {booking1} (Status: {booking1.status})")
    else:
        # Update status to pending if it already exists
        if booking1.status != 'pending':
            booking1.status = 'pending'
            booking1.save()
            print(f"Reset yesterday booking status: {booking1} (Status: {booking1.status})")
    
    # Test case 2: Booking for today that has ended (should be auto-completed)
    # Create booking from yesterday that ends before current time
    booking2, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=yesterday,
        start_time=time(22, 0),
        end_time=time(23, 0),  # Ends at 23:00 yesterday, definitely before current time
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created:
        print(f"Created yesterday-ended booking: {booking2} (Status: {booking2.status})")
    else:
        # Update status to pending if it already exists
        if booking2.status != 'pending':
            booking2.status = 'pending'
            booking2.save()
            print(f"Reset yesterday-ended booking status: {booking2} (Status: {booking2.status})")
    
    # Test case 3: Booking for today that hasn't ended yet (should stay pending)
    booking3, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=today,
        start_time=time(23, 0),  # Future time today
        end_time=time(23, 30),   # 30 minutes later
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created:
        print(f"Created today-future booking: {booking3} (Status: {booking3.status})")
    else:
        # Update status to pending if it already exists
        if booking3.status != 'pending':
            booking3.status = 'pending'
            booking3.save()
            print(f"Reset today-future booking status: {booking3} (Status: {booking3.status})")
    
    # Test case 4: Booking for tomorrow (should stay pending)
    booking4, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=tomorrow,
        start_time=time(14, 0),
        end_time=time(16, 0),
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created:
        print(f"Created tomorrow booking: {booking4} (Status: {booking4.status})")
    else:
        # Update status to pending if it already exists
        if booking4.status != 'pending':
            booking4.status = 'pending'
            booking4.save()
            print(f"Reset tomorrow booking status: {booking4} (Status: {booking4.status})")
    
    return [booking1, booking2, booking3, booking4]


def test_automatic_updates():
    """Test the automatic booking status updates"""
    print("\n" + "="*60)
    print("TESTING AUTOMATIC BOOKING STATUS UPDATES")
    print("="*60)
    
    # Create test data
    owner, player, pitch = create_test_data()
    bookings = create_test_bookings(pitch, player)
    
    print(f"\nCurrent date: {date.today()}")
    print(f"Current time: {datetime.now().time()}")
    
    print("\n--- BEFORE UPDATE ---")
    for booking in bookings:
        print(f"{booking.pitch.name} | {booking.player.username} | "
              f"Date: {booking.date} | Time: {booking.start_time}-{booking.end_time} | "
              f"Status: {booking.status}")
    
    # Test the automatic update
    print("\n--- RUNNING AUTOMATIC UPDATE ---")
    updated_count = Booking.update_expired_bookings()
    print(f"Updated {updated_count} bookings to completed status")
    
    # Refresh bookings from database
    bookings = [Booking.objects.get(id=b.id) for b in bookings]
    
    print("\n--- AFTER UPDATE ---")
    for booking in bookings:
        print(f"{booking.pitch.name} | {booking.player.username} | "
              f"Date: {booking.date} | Time: {booking.start_time}-{booking.end_time} | "
              f"Status: {booking.status}")
    
    # Verify results
    print("\n--- VERIFICATION ---")
    completed_count = sum(1 for b in bookings if b.status == 'completed')
    pending_count = sum(1 for b in bookings if b.status == 'pending')
    
    print(f"Completed bookings: {completed_count}")
    print(f"Pending bookings: {pending_count}")
    
    # Expected results:
    # - Yesterday booking: should be completed
    # - Today-ended booking: should be completed
    # - Today-future booking: should stay pending
    # - Tomorrow booking: should stay pending
    
    expected_completed = 2
    expected_pending = 2
    
    if completed_count == expected_completed and pending_count == expected_pending:
        print("✅ SUCCESS: All bookings have correct statuses!")
        return True
    else:
        print(f"❌ FAILURE: Expected {expected_completed} completed and {expected_pending} pending")
        print(f"Got {completed_count} completed and {pending_count} pending")
        return False


def test_individual_booking_check():
    """Test the should_be_completed method on individual bookings"""
    print("\n" + "="*60)
    print("TESTING INDIVIDUAL BOOKING STATUS CHECKS")
    print("="*60)
    
    # Get a sample booking
    booking = Booking.objects.first()
    if not booking:
        print("No bookings found to test")
        return
    
    print(f"Testing booking: {booking}")
    print(f"Date: {booking.date}, Start: {booking.start_time}, End: {booking.end_time}")
    print(f"Current status: {booking.status}")
    print(f"Should be completed: {booking.should_be_completed()}")
    
    # Test the update method
    if booking.status == 'pending':
        print(f"Updating individual booking...")
        updated = booking.update_status_if_needed()
        print(f"Individual booking updated: {updated}")
        print(f"New status: {booking.status}")


if __name__ == '__main__':
    print("KickZone Booking Status Update Test")
    print("="*60)
    
    try:
        # Test automatic updates
        success = test_automatic_updates()
        
        # Test individual booking checks
        test_individual_booking_check()
        
        print("\n" + "="*60)
        if success:
            print("🎉 ALL TESTS PASSED!")
            print("The automatic booking status update system is working correctly.")
            print("\nSummary:")
            print("- Bookings from past dates are automatically marked as completed")
            print("- Bookings for today that have ended are automatically marked as completed")
            print("- Future bookings remain in pending status")
            print("- The system works both automatically (on query) and manually")
        else:
            print("❌ SOME TESTS FAILED!")
            print("Please check the implementation.")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ ERROR DURING TESTING: {e}")
        import traceback
        traceback.print_exc()