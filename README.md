# React Native Sign-Up Form

This project is a simple sign-up form made with React Native (Expo).
It validates user input, shows error messages, displays the form status, and gives feedback when the user presses Submit.

## Features
- First Name and Last Name inputs
- Genre selection with radio buttons (Male / Female)
- Country selection with searchable list
- Age, Phone, Email, and Password inputs
- Field validation with error messages
- Form status label: Empty, Changing, Incomplete, Ready
- Success and error alerts on submit
- Form reset after a valid submission

## How to run the app
1. Install dependencies:
   - `npm install`
2. Start the Expo app:
   - `npx expo start`
3. Open it on:
   - Expo Go or
   - Android/iOS emulator, or
   - Web preview 

## Country data source
This project uses the following external API to load the country list:
- `https://restcountries.com/v3.1/all?fields=name`

If the API request fails (for example, no internet connection), the app uses a small fallback list of countries so the form still works.

## Validation rules implemented
- First Name: required
- Last Name: required
- Genre: required (Male or Female)
- Country: required
- Age: must be an integer between 18 and 130
- Phone: required and must use international format (example: `+1 202-555-0123 0r +505 87334675`)
- Email: required and must be a valid email
- Password: at least 8 characters, 1 uppercase letter, 1 number, and 1 special character

## Submit behavior
- If the form is valid:
  - A success alert is shown
  - The form is cleared (including genre and country)
- If the form is invalid:
  - An error alert is shown
  - The current values stay in the form so the user can fix them
  - Field-level error messages are displayed

## Assumptions / Limitations
- Built with Expo / React Native.
- Phone validation uses a simple regex for common international formats.
- Country selection is implemented with a searchable modal list (instead of a native picker package).
- Country list loading depends on internet access unless the fallback list is used.
