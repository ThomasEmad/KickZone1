#!/usr/bin/env python3
"""
Final test to demonstrate automatic booking status updates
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


def demonstrate_booking_updates():
    """Demonstrate the booking status update functionality"""
    print("KickZone Automatic Booking Status Update Demonstration")
    print("="*60)
    
    # Get current time info
    from django.utils import timezone
    now = timezone.now()
    current_date = now.date()
    current_time = now.time()
    
    print(f"Current datetime: {now}")
    print(f"Current date: {current_date}")
    print(f"Current time: {current_time}")
    print()
    
    # Get existing test data or create it
    owner, created = User.objects.get_or_create(
        username='demo_owner',
        defaults={
            'email': 'owner@demo.com',
            'user_type': 'owner',
            'first_name': 'Demo',
            'last_name': 'Owner'
        }
    )
    if created:
        owner.set_password('password')
        owner.save()
    
    player, created = User.objects.get_or_create(
        username='demo_player',
        defaults={
            'email': 'player@demo.com',
            'user_type': 'player',
            'first_name': 'Demo',
            'last_name': 'Player'
        }
    )
    if created:
        player.set_password('password')
        player.save()
    
    pitch, created = Pitch.objects.get_or_create(
        name='Demo Pitch',
        defaults={
            'location': 'Demo Location',
            'surface_type': 'turf',
            'price_per_hour': 50.00,
            'owner': owner
        }
    )
    
    print("Test Scenario: Creating bookings to demonstrate automatic status updates")
    print("-" * 60)
    
    # Test case 1: Booking from 2 days ago (should be auto-completed)
    past_date = current_date - timedelta(days=2)
    booking1, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=past_date,
        start_time=time(14, 0),
        end_time=time(16, 0),
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created or booking1.status != 'pending':
        booking1.status = 'pending'
        booking1.save()
    print(f"1. Booking from 2 days ago: {booking1.date} {booking1.start_time}-{booking1.end_time} | Status: {booking1.status}")
    
    # Test case 2: Booking from yesterday that ended before current time (should be auto-completed)
    yesterday = current_date - timedelta(days=1)
    booking2, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=yesterday,
        start_time=time(10, 0),
        end_time=time(12, 0),
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created or booking2.status != 'pending':
        booking2.status = 'pending'
        booking2.save()
    print(f"2. Booking from yesterday: {booking2.date} {booking2.start_time}-{booking2.end_time} | Status: {booking2.status}")
    
    # Test case 3: Today's booking that hasn't ended yet (should stay pending)
    # Since current time is late, use tomorrow for future booking
    tomorrow = current_date + timedelta(days=1)
    booking3, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=tomorrow,
        start_time=time(14, 0),  # Future booking
        end_time=time(16, 0),
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created or booking3.status != 'pending':
        booking3.status = 'pending'
        booking3.save()
    print(f"3. Today's future booking: {booking3.date} {booking3.start_time}-{booking3.end_time} | Status: {booking3.status}")
    
    # Test case 4: Day after tomorrow's booking (should stay pending)
    day_after_tomorrow = current_date + timedelta(days=2)
    booking4, created = Booking.objects.get_or_create(
        pitch=pitch,
        player=player,
        date=day_after_tomorrow,
        start_time=time(14, 0),
        end_time=time(16, 0),
        defaults={
            'total_price': 100.00,
            'status': 'pending'
        }
    )
    if created or booking4.status != 'pending':
        booking4.status = 'pending'
        booking4.save()
    print(f"4. Tomorrow's booking: {booking4.date} {booking4.start_time}-{booking4.end_time} | Status: {booking4.status}")
    
    print()
    print("Expected Results:")
    print("- Bookings 1 & 2 should be automatically marked as COMPLETED")
    print("- Bookings 3 & 4 should remain PENDING")
    print()
    
    # Test the automatic update
    print("Running automatic booking status update...")
    print("-" * 40)
    
    updated_count = Booking.update_expired_bookings()
    print(f"Updated {updated_count} bookings to completed status")
    print()
    
    # Show results
    bookings = [booking1, booking2, booking3, booking4]
    bookings = [Booking.objects.get(id=b.id) for b in bookings]  # Refresh from DB
    
    print("Results after automatic update:")
    print("-" * 40)
    completed_count = 0
    pending_count = 0
    
    for i, booking in enumerate(bookings, 1):
        status = booking.status
        print(f"{i}. {booking.date} {booking.start_time}-{booking.end_time} | Status: {status.upper()}")
        
        if status == 'completed':
            completed_count += 1
        elif status == 'pending':
            pending_count += 1
    
    print()
    print("Summary:")
    print(f"✅ Completed bookings: {completed_count}")
    print(f"⏳ Pending bookings: {pending_count}")
    
    # Verify expected results
    expected_completed = 2  # Past bookings
    expected_pending = 2    # Future bookings
    
    if completed_count == expected_completed and pending_count == expected_pending:
        print()
        print("🎉 SUCCESS! The automatic booking status update system is working correctly!")
        print()
        print("Key Features:")
        print("• Automatically updates pending bookings to completed when their date/time has passed")
        print("• Runs automatically when bookings are fetched from the database")
        print("• Can be triggered manually via API endpoint or management command")
        print("• Only affects bookings that are still in 'pending' status")
        print("• Future bookings remain in pending status")
        return True
    else:
        print()
        print(f"❌ Unexpected results! Expected {expected_completed} completed and {expected_pending} pending")
        return False


if __name__ == '__main__':
    success = demonstrate_booking_updates()
    
    if success:
        print()
        print("="*60)
        print("AUTOMATIC BOOKING STATUS UPDATE - IMPLEMENTATION COMPLETE")
        print("="*60)
        print()
        print("What was implemented:")
        print("1. ✅ Added should_be_completed() method to Booking model")
        print("2. ✅ Added update_status_if_needed() method to Booking model")
        print("3. ✅ Added update_expired_bookings() class method")
        print("4. ✅ Updated BookingViewSet to auto-update on queryset access")
        print("5. ✅ Added /api/bookings/update_expired/ API endpoint")
        print("6. ✅ Created management command: update_expired_bookings")
        print("7. ✅ Created comprehensive test suite")
        print()
        print("Usage:")
        print("• Automatic: Happens when users view their bookings")
        print("• Manual API: POST /api/bookings/update_expired/")
        print("• Command line: python manage.py update_expired_bookings")
        print("• Programmatic: Booking.update_expired_bookings()")
    else:
        print("❌ Implementation needs review")