# 🥗 Diet Recommendation App - Upgrade Guide

## ✅ New Features Added

Your Diet Recommendation App has been upgraded with four major new features:

---

## 1. 📅 Weekly Meal Plan

### Features:
- **7-Day Meal Plan** displayed as interactive cards
- Each day shows all 4 meals:
  - 🌅 Breakfast
  - ☀️ Lunch
  - 🌙 Dinner
  - 🍎 Snacks
- Meals vary daily but follow the same diet goal
- Clean card UI with hover effects
- Fully responsive grid layout

### Data Location:
```javascript
const WEEKLY_MEALS = {
  Monday: { breakfast, lunch, dinner, snacks },
  Tuesday: { breakfast, lunch, dinner, snacks },
  // ... 7 days
}
```

### Customization:
Edit the `WEEKLY_MEALS` object in `App.jsx` to add your own meal plans based on different diet types.

---

## 2. 📊 Monthly Plan (4-Week Structure)

### Features:
- **4-Week Progressive Plan** showing:
  - Week 1: 🔥 Fat Loss Kickoff
  - Week 2: 💪 Protein Boost
  - Week 3: 🌿 Clean Carbs
  - Week 4: ⚡ Recovery & Stabilize
- Each week includes:
  - Focus area with emoji
  - Calorie target
  - Summary of goals
- Gradient-styled cards with hover animations
- Top border accent bar

### Data Location:
```javascript
const MONTHLY_PLAN = [
  { week: 'Week 1', focus: '🔥 Fat Loss Kickoff', calorieTarget, summary },
  // ... 4 weeks
]
```

### Customization:
Modify `MONTHLY_PLAN` array to create different progressive plans for various diet types and fitness goals.

---

## 3. 🔔 Notification System (Browser API)

### Features:
- **Browser-based Notifications** using JavaScript Notification API
- **Meal Reminders:**
  - 🍳 Breakfast at 8:00 AM
  - 🍽️ Lunch at 1:00 PM
  - 🌙 Dinner at 8:00 PM
  - 💧 Water reminder every 2 hours

### How It Works:

#### Step 1: Request Permission
```javascript
Notification.requestPermission().then((permission) => {
  // permission === 'granted' if enabled
});
```

#### Step 2: Enable/Disable Toggle Button
- Click the "⏹️ Disabled" button to enable notifications
- Browser will request permission
- Button changes to "✅ Enabled" when active

#### Step 3: Automatic Reminders
- Background intervals check current time
- Notifications trigger automatically at scheduled times
- Demo message: "Time for Breakfast 🍳 - Start your day with a healthy breakfast!"

### Key Functions:

```javascript
// Request notification permission
requestNotificationPermission()

// Send a notification
sendNotification(title, options)

// Toggle notifications on/off
toggleNotifications()
```

### Configuration:
Edit `REMINDERS` array to change reminder times and messages:
```javascript
const REMINDERS = [
  { name: 'Breakfast', time: '08:00', emoji: '🍳' },
  { name: 'Lunch', time: '13:00', emoji: '🍽️' },
  { name: 'Dinner', time: '20:00', emoji: '🌙' },
  { name: 'Water Reminder', time: 'every 2 hours', emoji: '💧' },
];
```

### Browser Support:
- ✅ Chrome/Edge: Full support
- ✅ Firefox: Full support
- ✅ Safari: Full support (macOS 10.14+)
- ⚠️ Opera: Full support
- Note: Users must grant permission first

---

## 4. 🎨 UI Enhancements

### New CSS Classes Added:

#### Weekly Plan Styles:
```css
.weekly-grid        /* Grid layout for days */
.day-card           /* Individual day card */
.day-header         /* Day name header */
.meal-item          /* Individual meal */
.meal-label         /* Meal time (Breakfast, etc.) */
.meal-text          /* Meal description */
```

#### Monthly Plan Styles:
```css
.monthly-grid       /* Grid layout for weeks */
.week-card          /* Individual week card */
.week-number        /* Week label (Week 1, etc.) */
.week-focus         /* Focus area (Fat Loss, etc.) */
.week-detail        /* Calorie target box */
.week-summary       /* Week goal summary */
```

### Design Features:
- ✨ Glassmorphic cards with backdrop blur
- 🎨 Gradient overlays on weekly/monthly sections
- ✅ Smooth hover animations (scale, shadow, color)
- 📱 Fully responsive on mobile/tablet/desktop
- 🌓 Dark theme with light theme support
- 🎯 Green accent color (#10b981) matching existing design

---

## 📂 File Changes

### Modified Files:
1. **App.jsx** - Added data structures and notification logic
2. **App.css** - Added new CSS classes for layout and styling

### Added Data Structures:
```javascript
WEEKLY_MEALS        // 7-day meal plan
MONTHLY_PLAN        // 4-week progressive plan
REMINDERS           // Notification timings
```

### Added State Variables:
```javascript
notificationsEnabled    // Boolean: Are notifications active?
notificationPermission  // String: 'granted' | 'denied' | 'default'
```

### Added Functions:
```javascript
requestNotificationPermission()  // Ask browser for permission
sendNotification(title, options) // Send a notification
toggleNotifications()            // Enable/disable reminders
```

---

## 🚀 How to Use

### For End Users:

1. **Fill in your details** on the left panel
2. **Click "Get My Meal Plan"** to generate recommendations
3. **Scroll down** to see:
   - Daily recommendation (existing feature)
   - 📅 Weekly Meal Plan
   - 📊 4-Week Monthly Plan
   - 🔔 Notification Settings

4. **Enable Notifications:**
   - Click the "⏹️ Disabled" button
   - Allow browser permission when prompted
   - Button changes to "✅ Enabled"
   - Receive reminders automatically

### For Developers:

#### To customize weekly meals:
```javascript
const WEEKLY_MEALS = {
  Monday: {
    breakfast: 'Your meal here',
    lunch: 'Your meal here',
    dinner: 'Your meal here',
    snacks: 'Your meal here',
  },
  // Add more days...
};
```

#### To customize monthly plan:
```javascript
const MONTHLY_PLAN = [
  {
    week: 'Week 1',
    focus: '🔥 Your Focus',
    calorieTarget: 'Your Target',
    summary: 'Your Summary',
  },
  // Add more weeks...
];
```

#### To customize reminders:
```javascript
const REMINDERS = [
  { name: 'Your Reminder', time: 'HH:MM', emoji: '🍳' },
];
```

---

## ⚠️ Important Notes

1. **Notifications require user permission** - Always ask first
2. **Browser-based only** - Notifications won't work if browser is closed
3. **Permission persistent** - Users only grant once per browser
4. **Mobile support** - Works on mobile browsers that support Notification API
5. **HTTPS recommended** - Some notifications may not work on HTTP

---

## 🔧 Troubleshooting

### Notifications not working?
- ✅ Check if browser permission is granted
- ✅ Verify notifications aren't blocked in browser settings
- ✅ Try a different browser (Chrome/Firefox recommended)
- ✅ Check browser console for errors

### Styles not applying?
- ✅ Clear browser cache (Ctrl+Shift+Delete)
- ✅ Ensure `App.css` is imported in `App.jsx`
- ✅ Check for CSS conflicts

### Weekly/Monthly sections not showing?
- ✅ Generate a meal plan first (click "Get My Meal Plan")
- ✅ Check browser console for JavaScript errors
- ✅ Ensure all data is properly formatted

---

## 📊 Sample Data

### Weekly Plan Example:
```
Monday: Oatmeal with berries → Grilled chicken with quinoa → Baked salmon with sweet potato
Tuesday: Eggs with toast → Turkey wrap → Lean beef steak with brown rice
...and 5 more days
```

### Monthly Plan Example:
```
Week 1: Fat Loss Kickoff (-500 cal/day)
Week 2: Protein Boost (-500 cal/day)
Week 3: Clean Carbs (-400 cal/day)
Week 4: Recovery & Stabilize (0 cal/day)
```

---

## 🎯 Future Enhancement Ideas

1. **Database Integration** - Store user meal preferences
2. **Custom Meal Plans** - Let users edit meal plans
3. **Email Reminders** - Add email notifications
4. **Mobile App** - Build React Native version
5. **Shopping List** - Generate automatic shopping lists
6. **Nutrition Tracking** - Add meal logging and tracking
7. **Recipes** - Link meals to detailed recipes
8. **Social Sharing** - Share meal plans with friends

---

## 💡 Code Quality

✅ **Clean Code:**
- Modular components
- Clear state management
- Readable variable names
- Proper formatting

✅ **Responsive Design:**
- Mobile-first approach
- Breakpoints at 768px and 1024px
- Flexible grid layouts
- Touch-friendly buttons

✅ **Accessibility:**
- Semantic HTML
- Proper color contrast
- Clear labels
- Keyboard navigation support

---

## 📝 License

This upgrade maintains the same license as your original project.

---

**Enjoy your upgraded Diet Recommendation App! 🎉**

For questions or issues, refer to the function comments in `App.jsx` and CSS classes in `App.css`.
