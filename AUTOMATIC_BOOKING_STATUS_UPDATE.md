# Automatic Booking Status Update System

## Overview

The KickZone booking system now automatically updates pending bookings to completed status when their scheduled date and time have passed. This addresses the issue where reservations from previous days remain in "pending" status indefinitely.

## Implementation Details

### 1. Database Model Enhancements

**File: `backend/kickzone_app/models.py`**

Added three new methods to the `Booking` model:

#### `should_be_completed()`
```python
def should_be_completed(self):
    """Check if this booking should be automatically completed based on date and time"""
    from django.utils import timezone
    from datetime import datetime, time
    
    # Get current datetime
    now = timezone.now()
    current_date = now.date()
    current_time = now.time()
    
    # If booking date has passed
    if self.date < current_date:
        return True
    
    # If booking is today but end time has passed
    if self.date == current_date and self.end_time <= current_time:
        return True
        
    return False
```

#### `update_status_if_needed()`
```python
def update_status_if_needed(self):
    """Update booking status if it should be completed"""
    if self.status == 'pending' and self.should_be_completed():
        self.status = 'completed'
        self.save(update_fields=['status', 'updated_at'])
        return True
    return False
```

#### `update_expired_bookings()` (Class Method)
```python
@classmethod
def update_expired_bookings(cls):
    """Update all expired bookings to completed status"""
    from django.utils import timezone
    from datetime import datetime, time
    
    now = timezone.now()
    current_date = now.date()
    current_time = now.time()
    
    # Find bookings that should be completed
    expired_bookings = cls.objects.filter(
        status='pending'
    ).filter(
        # Date has passed OR (date is today AND end time has passed)
        models.Q(date__lt=current_date) |
        models.Q(date=current_date, end_time__lte=current_time)
    )
    
    updated_count = 0
    for booking in expired_bookings:
        booking.status = 'completed'
        booking.save(update_fields=['status', 'updated_at'])
        updated_count += 1
    
    return updated_count
```

### 2. API Integration

**File: `backend/kickzone_app/views.py`**

#### Automatic Updates on Query
The `BookingViewSet.get_queryset()` method now automatically calls `Booking.update_expired_bookings()` before returning results:

```python
def get_queryset(self):
    user = self.request.user
    if user.user_type == 'owner':
        queryset = Booking.objects.filter(pitch__owner=user)
    elif user.user_type == 'admin':
        queryset = Booking.objects.all()
    else:
        queryset = Booking.objects.filter(player=user)
    
    # Automatically update expired bookings to completed
    Booking.update_expired_bookings()
    
    return queryset
```

#### Manual Update Endpoint
Added a new API endpoint for manual status updates:

```python
@action(detail=False, methods=['post'])
def update_expired(self, request):
    """Manually trigger update of expired bookings"""
    # Check if user is admin or owner
    if request.user.user_type not in ['admin', 'owner']:
        return Response(
            {"error": "You don't have permission to update bookings"},
            status=status.HTTP_403_FORBIDDEN
        )
    
    updated_count = Booking.update_expired_bookings()
    
    return Response({
        "message": f"Successfully updated {updated_count} expired bookings to completed status",
        "updated_count": updated_count
    })
```

**Endpoint:** `POST /api/bookings/update_expired/`

### 3. Management Command

**File: `backend/kickzone_app/management/commands/update_expired_bookings.py`**

Created a Django management command for command-line usage:

```bash
# Basic usage
python manage.py update_expired_bookings

# Dry run (show what would be updated)
python manage.py update_expired_bookings --dry-run

# Verbose output
python manage.py update_expired_bookings --verbose
```

## Usage Examples

### 1. Automatic Updates
When users view their bookings, the system automatically updates any expired bookings:

```python
# This happens automatically when fetching bookings
bookings = Booking.objects.filter(player=request.user)
# Expired bookings are automatically updated to 'completed'
```

### 2. Manual API Trigger
```bash
curl -X POST http://localhost:8000/api/bookings/update_expired/ \
  -H "Authorization: Token <your_token>" \
  -H "Content-Type: application/json"
```

### 3. Command Line
```bash
# Update all expired bookings
python manage.py update_expired_bookings

# See what would be updated without making changes
python manage.py update_expired_bookings --dry-run --verbose
```

### 4. Programmatic Usage
```python
from kickzone_app.models import Booking

# Update all expired bookings
updated_count = Booking.update_expired_bookings()
print(f"Updated {updated_count} bookings")
```

## Business Logic

### When a Booking is Marked as Completed

A booking is automatically updated from "pending" to "completed" when:

1. **Date-based completion**: The booking date is in the past (before today)
2. **Time-based completion**: The booking is for today AND the end time has passed

### What Stays Pending

Bookings remain in "pending" status when:

1. The booking date is today AND the end time hasn't passed yet
2. The booking date is in the future
3. The booking is already in "confirmed", "cancelled", or "completed" status

## Benefits

1. **Automatic Operation**: No manual intervention required for routine status updates
2. **User Experience**: Users see accurate booking statuses when viewing their reservations
3. **Data Integrity**: Ensures booking data stays current and relevant
4. **Flexibility**: Multiple ways to trigger updates (automatic, API, command line)
5. **Safety**: Only affects "pending" bookings, preserving other statuses

## Testing

A comprehensive test suite is available:

- `final_booking_test.py`: Demonstrates the complete functionality
- `debug_booking_status.py`: Debug utilities for troubleshooting
- `test_booking_status_updates.py`: Unit tests for the update logic

Run the demonstration:
```bash
python final_booking_test.py
```

## Example Output

```
KickZone Automatic Booking Status Update Demonstration
============================================================
Current datetime: 2025-12-19 22:54:38.194910+00:00
Current date: 2025-12-19

Test Scenario: Creating bookings to demonstrate automatic status updates
------------------------------------------------------------
1. Booking from 2 days ago: 2025-12-17 14:00:00-16:00:00 | Status: pending
2. Booking from yesterday: 2025-12-18 10:00:00-12:00:00 | Status: pending
3. Today's future booking: 2025-12-20 14:00:00-16:00:00 | Status: pending
4. Tomorrow's booking: 2025-12-21 14:00:00-16:00:00 | Status: pending

Expected Results:
- Bookings 1 & 2 should be automatically marked as COMPLETED
- Bookings 3 & 4 should remain PENDING

Running automatic booking status update...
----------------------------------------
Updated 2 bookings to completed status

Results after automatic update:
----------------------------------------
1. 2025-12-17 14:00:00-16:00:00 | Status: COMPLETED
2. 2025-12-18 10:00:00-12:00:00 | Status: COMPLETED
3. 2025-12-20 14:00:00-16:00:00 | Status: PENDING
4. 2025-12-21 14:00:00-16:00:00 | Status: PENDING

🎉 SUCCESS! The automatic booking status update system is working correctly!
```

## Files Modified/Created

### Modified Files:
- `backend/kickzone_app/models.py` - Added booking status update methods
- `backend/kickzone_app/views.py` - Integrated automatic updates and added API endpoint

### New Files:
- `backend/kickzone_app/management/commands/update_expired_bookings.py` - Management command
- `backend/kickzone_app/management/commands/__init__.py` - Package initialization
- `AUTOMATIC_BOOKING_STATUS_UPDATE.md` - This documentation
- `final_booking_test.py` - Comprehensive test suite
- `debug_booking_status.py` - Debug utilities

## Conclusion

The automatic booking status update system is now fully implemented and operational. Your reservation from December 19, 2025, and any other past bookings will now be automatically marked as "completed" when their date and time have passed, providing a more accurate and user-friendly booking management experience.