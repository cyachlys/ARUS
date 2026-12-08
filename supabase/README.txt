ARUS - Logout Confirmation Patch

What changed:
- Adds a simple confirmation dialog before signing out.
- The dialog has only two choices: Tidak / Ya (No / Yes).
- Choosing Tidak closes the dialog and keeps the current session.
- Choosing Ya runs the existing logout flow.
- Covers both the top-header logout button and the User Profile logout button because both already use the shared onLogout handler.

Install:
1. Back up your current src/App.jsx.
2. Replace src/App.jsx with the App.jsx from this patch.
3. Run npm run dev.
4. Test logout from the header for User/Admin/SAR and from User Profile.

No database or Supabase SQL changes are required.
