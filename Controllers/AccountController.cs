using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Policy;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class AccountController : Controller
    {
        // GET: Account
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        [HttpGet]
        public ActionResult ForgotPassword()
        {
            return View();
        }

        [HttpPost]
        [ActionName("ForgotPassword")]
        [ValidateAntiForgeryToken]
        public JsonResult ForgotPasswordPost()
        {
            var email = Request.Form["Email"];

            // Check existed email

            if(string.IsNullOrEmpty(email))
            {
                return Json(new
                {
                    success = false,
                    message = "Please enter your email!",
                    typeError = "emailError"
                });
            }

            if (!Regex.IsMatch(email, @"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"))
            {
                return Json(new
                {
                    success = false,
                    message = "Your email format is incorrect!",
                    typeError = "emailError"
                });
            }

            var cus = this._db.Customers.FirstOrDefault(c => c.Email.Equals(email));
            if (cus == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Email does not exist.",
                    typeError = "emailError"
                });
            }

            // If customer's email exist.
            Session["EmailCustomer"] = cus.Email;

            string token = Guid.NewGuid().ToString();
            cus.ResetPasswordToken = token;
            cus.ResetTokenExpiry = DateTime.Now.AddMinutes(30);
            this._db.SubmitChanges();

            string link = Url.Action("ResetPassword", "Account", new {cusToken = token}, Request.Url.Scheme);
            string content = $@"
                <p>Dear {(cus.CustomerName != null ? cus.CustomerName : cus.Phone)},</p>
                <p>Greetings from Bfood.</p>
                <p>You have requested a password reset.</p>
                <p>Your recovery code is: {token}</p>
                <p>This token will expire in 30 minutes:</p>";

            bool sent = Common.Common.SendMail("Bfood", "Reset your password", content, cus.Email);

            if (sent)
                return Json(new { success = true, message = "We’ve sent a recovery code to your email address." });
            else
                return Json(new { success = false, message = "Sorry, we couldn't send the email. Please try again later." });
        }


        [HttpGet]
        public ActionResult ResetPassword()
        {
            return View();
        }

        [HttpPost]
        [ActionName("ResetPassword")]
        [ValidateAntiForgeryToken]
        public JsonResult ResetPasswordPost()
        {
            var token = Request.Form["ResetPasswordToken"];
            var newPassword = Request.Form["CustomerPassword"];
            var confirmPassword = Request.Form["ConfirmPassword"];
            var email = Session["EmailCustomer"] as string;

            var cus = this._db.Customers.FirstOrDefault(c => c.Email.Equals(email));

            if(cus == null || string.IsNullOrEmpty(token))
            {
                return Json(new
                {
                    success = false,
                    message = "TokenMissing",
                    typeError = "tokenError"
                });
            }

            if(!token.Equals(cus.ResetPasswordToken) || DateTime.Now > cus.ResetTokenExpiry)
            {
                return Json(new
                {
                    success = false,
                    message = "The token is invalid or has expired.",
                    typeError = "tokenError"
                });
            }

            // Regex string to validate password
            var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\S]{8,20}$");
            if (!passwordRegex.IsMatch(newPassword))
            {
                return Json(new
                {
                    success = false,
                    message = "Use at least 8 characters and maximum 20 characters, including uppercase, lowercase, and a number.",
                    typeError = "passwordError"
                });
            }

            // Check confirm password
            if (!confirmPassword.Equals(newPassword))
            {
                return Json(new
                {
                    success = false,
                    message = "Confirm password not match with enter password",
                    typeError = "confirmPasswordError"
                });
            }

            cus.CustomerPassword = newPassword;
            cus.ResetPasswordToken = null;
            cus.ResetTokenExpiry = null;
            this._db.SubmitChanges();

            Session["EmailCustomer"] = null;
            
            return Json(new
            {
                success = true,
                message = "Password changed! You can now use your new password to log in."
            });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult VerifyPassword()
        {

            try
            {

                var customer = Session["User"] as Customer;
                if(customer == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Your session has expired.",
                        redirectUrl = Url.Action("Login", "User"),
                        typeError = "sessionExpired"
                    });
                }

                var password = Request.Form["CustomerPassword"]?.Trim();

                if(string.IsNullOrWhiteSpace(password))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please enter your password",
                        typeError = "customerPasswordError"
                    });
                }

                if(!customer.CustomerPassword.Equals(password))
                {
                    return Json(new
                    {
                        success = false,
                        message = "The password you entered is incorrect.",
                        typeError = "customerPasswordError"
                    });
                }

                return Json(new
                {
                    success = true,
                    redirectUrl = Url.Action("ChangePassword", "Account")
                });
            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "Internal server error: " + ex.Message,
                    typeError = "serverError"
                });
            }

        }


        [HttpGet]
        public ActionResult ChangePassword()
        {
            var customer = Session["User"] as Customer;
            if(customer == null)
            {
                return RedirectToAction("Login", "User");
            }
            return View();
        }


        [HttpPost]
        [ActionName("ChangePassword")]
        [ValidateAntiForgeryToken]
        public JsonResult ChangePasswordPost()
        {
            try
            {
                var customer = Session["User"] as Customer;
                if (customer == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Your session has expired.",
                        redirectUrl = Url.Action("Login", "User"),
                        typeError = "sessionExpired"
                    });
                }

                var newPassword = Request.Form["CustomerPassword"]?.Trim();
                var confirmPassword = Request.Form["ConfirmPassword"]?.Trim();
                if (string.IsNullOrWhiteSpace(newPassword) || string.IsNullOrWhiteSpace(confirmPassword))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please enter your password and confirm password",
                        typeError = "fillError"
                    });
                }
                var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\S]{8,20}$");
                if (!passwordRegex.IsMatch(newPassword))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Use at least 8 characters and maximum 20 characters, including uppercase, lowercase, and a number.",
                        typeError = "passwordError"
                    });
                }
                if(!confirmPassword.Equals(newPassword))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Your confirm password is not match with entered password",
                        typeError = "confirmError"
                    });
                }

                var dbCus = this._db.Customers.FirstOrDefault(cus => cus.CustomerID == customer.CustomerID);
                if(dbCus == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Customer not found!",
                        typeError = "customerError"
                    });
                }

                dbCus.CustomerPassword = newPassword;
                this._db.SubmitChanges();
                Session["User"] = dbCus;
                return Json(new
                {
                    success = true,
                    message = "Change password successfully!",
                    redirectUrl = Url.Action("Account", "CustomerAccount")
                });
            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "Internal server error: " + ex.Message,
                    typeError = "serverError"
                });
            }
        }

    }
}