## Sign-in

From the API directory, apply the authentication migration and create the first administrator.
The provisioning command prompts privately for a password.

~~~powershell
.venv/Scripts/python.exe -m alembic upgrade head
.venv/Scripts/python.exe -m noor_foods_api.provision admin admin@example.com
~~~

Use your own administrator email. Open `/store/admin-login.html` for administration
or `/store/user-login.html` for shopping. New customers can register on the customer
page. To enable a pre-existing customer, verify their identity and run the same
provisioning command with `user` and their recorded email address.
Sessions expire after eight hours and sign-out revokes the current token.
