# ClubMart

A web store for campus club merchandise, built for UiTM Raub students.

**Live demo:** https://clubmart-28927.web.app

| Demo account (student) | |
|---|---|
| Email | `demo@clubmart.test` |
| Password | `ADD_DEMO_PASSWORD` |

## Features

**Students**
- Sign up and log in
- Browse, search and filter merchandise
- Choose sizes, add to cart and place orders
- Track order status and edit their profile

**Admins**
- Dashboard with product, order, student and revenue figures
- Add, edit and delete products with photo upload
- Automatic category detection from what the admin types
- Approve, complete or reject orders, with filters, search and history
- Manage user details and roles

## Built with

- Expo (React Native) with Expo Router and TypeScript
- Firebase Authentication, Cloud Firestore and Firebase Hosting
- Cloudinary for product images

## Screenshots

| Home | Shop | Product details |
|---|---|---|
| ![Home](screenshots/home.png) | ![Shop](screenshots/shop.png) | ![Product details](screenshots/product.png) |

| Admin dashboard | Manage orders |
|---|---|
| ![Dashboard](screenshots/dashboard.png) | ![Orders](screenshots/orders.png) |

## Run it locally

```bash
git clone https://github.com/madone-cyber/ClubMart-App.git
cd ClubMart-App
npm install
```

Create a `.env` file in the project folder:

```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
```

Then start the web app:

```bash
npx expo start --web
```

To use your own backend, replace the settings in `firebase/firebaseConfig.ts` and add your own Firestore security rules.

## Deploy

```bash
npx expo export -p web
firebase deploy --only hosting
```

## Known limitations

- Order totals are calculated in the app and are not verified by a server.
- The cart is not saved after a page refresh.
- No online payment gateway is connected.
