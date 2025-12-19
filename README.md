# KickZone - Football Pitch Booking System

A comprehensive football pitch booking system with Django backend and React frontend.

## Backend Sample Data Generation

This project includes a Django management command to generate sample data using the Faker library for all models.

### Installation

First, install the required dependencies:

```bash
cd backend
pip install -r requirements.txt
```

### Generate Sample Data

Run the following command to generate sample data:

```bash
python manage.py generate_sample_data
```

#### Options

You can customize the amount of data generated using the following options:

- `--users`: Number of users to create (default: 20)
- `--pitches`: Number of pitches to create (default: 10)
- `--bookings`: Number of bookings to create (default: 50)
- `--reviews`: Number of reviews to create (default: 30)
- `--tournaments`: Number of tournaments to create (default: 5)
- `--messages`: Number of messages to create (default: 40)
- `--promotions`: Number of promotions to create (default: 5)

Example with custom values:

```bash
python manage.py generate_sample_data --users 50 --pitches 20 --bookings 100
```

### Clear Sample Data

To remove all generated sample data:

```bash
python manage.py clear_sample_data
```

### What Data is Generated

The command creates:

1. **Users**: Admin, pitch owners, and players with realistic usernames, emails, and profile information
2. **Pitches**: Football pitches with various surface types, locations, prices, and sizes
3. **Pitch Availabilities**: Opening/closing times for each day of the week
4. **Bookings**: Future bookings with different statuses (pending, confirmed, cancelled, completed)
5. **Payments**: Payment records linked to bookings with various statuses
6. **Reviews**: User reviews and ratings for pitches
7. **Tournaments**: Football tournaments organized by pitch owners
8. **Tournament Teams**: Teams registered for tournaments
9. **Messages**: User-to-user messaging
10. **Promotions**: Discount codes with validity periods
11. **System Settings**: Default application configuration

### Default Admin User

After running the sample data command, you'll have an admin user:

- **Username**: `admin`
- **Password**: `admin123`
- **Email**: `admin@kickzone.com`

### Data Structure

The generated data maintains proper relationships:
- Users own pitches
- Bookings are linked to pitches and players
- Reviews are created by players who have completed bookings
- Tournament teams are linked to tournaments and captains
- Messages are exchanged between different users
- Payments are associated with bookings

This sample data is perfect for testing, development, and demonstrating the application's features.
