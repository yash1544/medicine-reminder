# MedCare - Medicine Reminder Website

A modern, responsive web application for managing medicine reminders and tracking medication schedules.

## Features

- **Add Reminders**: Set reminders for medications with dosage, time, frequency, and notes
- **Today's Schedule**: View all medications scheduled for today with their status
- **Upcoming Reminders**: See the next 3 upcoming medications
- **Statistics Dashboard**: Track taken, pending, and total medications for the day
- **Medication History**: View history of taken and missed medications
- **Notifications**: Get browser notifications for upcoming medications
- **Refill Alerts**: Set alerts for medicine refills
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Local Storage**: All data is saved locally in your browser

## How to Use

1. **Add a Reminder**:
   - Click "Add Reminder" button
   - Fill in medicine details (name, dosage, time, frequency, notes)
   - Click "Save Reminder"

2. **Manage Medications**:
   - View today's schedule
   - Mark medications as "Taken" or "Skip"
   - Track your progress with statistics

3. **View History**:
   - Click "History" button to see past medication records
   - See when medications were taken or missed

4. **Notifications**:
   - Click the bell icon to view notifications
   - Get reminders 5 minutes before medication time
   - Clear notifications when read

## Setup

Simply open the `index.html` file in a modern web browser. No server or installation required!

## Browser Requirements

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Permissions

The app requests notification permission to send medication reminders. You can deny this and still use the app with in-app notifications.

## Data Storage

All data is stored locally in your browser's localStorage. Clearing browser data will remove all your reminders and history.

## Customization

You can customize:
- Colors in `style.css` (update CSS variables)
- Notification timing in `script.js`
- Add more frequency options in the form
- Modify the layout for different screen sizes

## Future Enhancements

Potential features to add:
- Email/SMS notifications
- Cloud backup
- Multiple user profiles
- Prescription scanning
- Doctor appointment scheduling
- Medicine inventory management
- Export/Import data
- Dark mode

## License

This project is for educational purposes. Feel free to modify and use as needed.