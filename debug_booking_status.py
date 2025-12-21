#!/usr/bin/env python3
"""
Debug script to check booking status update logic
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

from kickzone_app.models import Booking
from django.utils import timezone
from django.db.models import Q


def debug_booking_status():
    """Debug the booking status update logic"""
    print("Debugging booking status update logic")
    print("="*50)
    
    # Get current time info
    now = timezone.now()
    current_date = now.date()
    current_time = now.time()
    
    print(f"Current datetime: {now}")
    print(f"Current date: {current_date}")
    print(f"Current time: {current_time}")
    print()
    
    # Get all pending bookings
    pending_bookings = Booking.objects.filter(status='pending')
    print(f"Total pending bookings: {pending_bookings.count()}")
    print()
    
    for booking in pending_bookings:
        print(f"Booking: {booking}")
        print(f"  Date: {booking.date}")
        print(f"  Start time: {booking.start_time}")
        print(f"  End time: {booking.end_time}")
        print(f"  Status: {booking.status}")
        print(f"  Should be completed: {booking.should_be_completed()}")
        
        # Check individual conditions
        print(f"  Date < current_date: {booking.date < current_date}")
        print(f"  Date == current_date: {booking.date == current_date}")
        if booking.date == current_date:
            print(f"  End time <= current_time: {booking.end_time <= current_time}")
        
        print()
    
    # Test the query logic
    print("Testing database query logic:")
    print("-" * 30)
    
    # Method 1: Using Q objects
    expired_query = Q(date__lt=current_date) | Q(date=current_date, end_time__lte=current_time)
    expired_bookings_q = Booking.objects.filter(status='pending').filter(expired_query)
    print(f"Method 1 (Q objects): {expired_bookings_q.count()} bookings")
    
    # Method 2: Manual filtering
    manual_expired = []
    for booking in pending_bookings:
        if booking.should_be_completed():
            manual_expired.append(booking)
    print(f"Method 2 (Manual): {len(manual_expired)} bookings")
    
    # Show the difference
    if expired_bookings_q.count() != len(manual_expired):
        print("❌ MISMATCH: Database query and manual check don't match!")
        
        # Find the differences
        q_ids = set(expired_bookings_q.values_list('id', flat=True))
        manual_ids = set(b.id for b in manual_expired)
        
        missing_from_q = manual_ids - q_ids
        extra_in_q = q_ids - manual_ids
        
        if missing_from_q:
            print(f"  Missing from Q query: {missing_from_q}")
        if extra_in_q:
            print(f"  Extra in Q query: {extra_in_q}")
    else:
        print("✅ MATCH: Database query and manual check match!")


if __name__ == '__main__':
    debug_booking_status()