using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Linq.Expressions;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class UserController : Controller
    {

        private dbBFoodDataContext _db = new dbBFoodDataContext();

        [HttpGet]
        public ActionResult Register()
        {
            return View();
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        [ActionName("Register")]
        public JsonResult RegisterPost()
        {
            var name = Request.Form["CustomerName"]?.Trim();
            var dob = Request.Form["DOB"]?.Trim();
            var address = Request.Form["CustomerAddress"]?.Trim();
            var email = Request.Form["Email"]?.Trim();
            var password = Request.Form["CustomerPassword"]?.Trim();
            var confirmPassword = Request.Form["ConfirmPassword"]?.Trim();
            var phone = Request.Form["Phone"]?.Trim();
            var cover = Request.Files["CustomerCover"];
            
            if(string.IsNullOrWhiteSpace(name))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your full name please",
                    typeError = "nameError"
                });
            }

            if(name.Length > 50)
            {
                return Json(new
                {
                    success = false,
                    message = "Name must not exceed 50 characters.",
                    typeError = "nameError"
                });
            }

            if (string.IsNullOrWhiteSpace(address))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your address please",
                    typeError = "addressError"
                });
            }

            if(address.Length > 100)
            {
                return Json(new
                {
                    success = false,
                    message = "Address must not exceed 100 characters.",
                    typeError = "addressError"
                });
            }

            if(string.IsNullOrWhiteSpace(email))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your email please",
                    typeError = "emailError"
                });
            }

            if (email.Length > 100)
            {
                return Json(new
                {
                    success = false,
                    message = "Email must not exceed 100 characters.",
                    typeError = "emailError"
                });
            }

            // Check if email and phone number already exist!
            if (_db.Customers.Any(c => c.Email.Equals(email)))
            {
                return Json(new 
                {
                    success = false, 
                    message = "This account email already exist!",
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

            if(string.IsNullOrWhiteSpace(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your password please",
                    typeError = "passwordError"
                });
            }

            // Regex string to validate password
            var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\S]{8,20}$");
            if (!passwordRegex.IsMatch(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Please enter a password with 8–20 characters, at least one uppercase letter, one lowercase letter, and one number.",
                    typeError = "passwordError"
                });
            }

            if (string.IsNullOrWhiteSpace(confirmPassword))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your confirm password please",
                    typeError = "confirmPasswordError"
                });
            }

            // Check confirm password
            if (!confirmPassword.Equals(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Confirm password not match with enter password",
                    typeError = "confirmPasswordError"
                });
            }

            if (string.IsNullOrWhiteSpace(phone))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your phone number please",
                    typeError = "phoneError"
                });
            }

            if (!Regex.IsMatch(phone, @"^(0|\+84)[3|5|7|8|9][0-9]{8}$"))
            {
                return Json(new
                {
                    success = false,
                    message = "The phone number format is incorrect!",
                    typeError = "phoneError"
                });
            }

            if (_db.Customers.Any(c => c.Phone.Equals(phone)))
            {
                return Json(new
                {
                    success = false,
                    message = "This phone number already exist!",
                    typeError = "phoneError"
                });
            }

            string coverPath = null;
            if (cover != null && cover.ContentLength > 0)
            {
                try
                {
                    var allowedTypes = new[] { "image/jpeg", "image/png" };
                    if (!allowedTypes.Contains(cover.ContentType))
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Please upload a valid image file!",
                            typeError = "coverError"
                        });
                    }

                    using (var img = System.Drawing.Image.FromStream(cover.InputStream))
                    {
                        string fileNameJpg = Guid.NewGuid().ToString() + ".jpg";
                        string path = Path.Combine(Server.MapPath("~/Content/images/customers"), fileNameJpg);
                        img.Save(path, System.Drawing.Imaging.ImageFormat.Jpeg);
                        coverPath = "~/Content/images/customers/" + fileNameJpg;
                    }
                }
                catch
                {
                    return Json(new
                    {
                        success = false,
                        message = "File is not a valid image!",
                        typeError = "coverError"
                    });
                }
            }

            // Create a new customer
            Customer newCus = new Customer
            {
                CustomerName = name,
                DOB = string.IsNullOrEmpty(dob) ? (DateTime?)null : DateTime.Parse(dob),
                CustomerAddress = address,
                Email = email,
                CustomerPassword = password,
                Phone = phone,
                CustomerCover = coverPath,
                CustomerRole = "User"
            };
            _db.Customers.InsertOnSubmit(newCus);
            _db.SubmitChanges();

            DeliveryInfor deliveryInfor = new DeliveryInfor
            {
                CustomerID = newCus.CustomerID,
                CustomerName = newCus.CustomerName,
                Phone = newCus.Phone,
                CustomerAddress = newCus.CustomerAddress,
                IsSelect = true,
                IsDisabled = false
            };

            _db.DeliveryInfors.InsertOnSubmit(deliveryInfor);
            _db.SubmitChanges();

            return Json(new { success = true, message = "Registration successful!"});
        }


        [HttpGet]
        public ActionResult Login()
        {
            return View();
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        [ActionName("Login")]
        public JsonResult LoginPost()
        {


            var phone = Request.Form["Phone"]?.Trim();
            var password = Request.Form["CustomerPassword"]?.Trim();

            if(string.IsNullOrWhiteSpace(phone) || string.IsNullOrWhiteSpace(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Please, enter phone and password to access your account!",
                    typeError = "accountError"
                });
            }

            if (!Regex.IsMatch(phone, @"^(0|\+84)[3|5|7|8|9][0-9]{8}$"))
            {
                return Json(new
                {
                    success = false,
                    message = "The phone number format is incorrect!",
                    typeError = "phoneError"
                });
            }

            var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\S]{8,20}$");
            if (!passwordRegex.IsMatch(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Please enter a password with 8–20 characters, at least one uppercase letter, one lowercase letter, and one number.",
                    typeError = "passwordError"
                });
            }

            var cus = this._db.Customers.FirstOrDefault(c => c.Phone.Equals(phone) && c.CustomerPassword.Equals(password));

            if(cus == null)
            {
                return Json(new
                {
                    success = false,
                    message = "This account does not exist.",
                    typeError = "accountError"
                });
            }
            else if (cus.IsDisable == true)
            {
                return Json(new
                {
                    success = false,
                    message = "This account has been disabled. Please contact support.",
                    typeError = "accountError"
                });
            }
            /* Successful case */
            else
            {
                Session["User"] = cus;
                //Session["Guest"] = null;
                Session.Remove("Guest");
                return Json(new
                {
                    success = true,
                    message = "Loggin Successfully"
                });
            }
        }
        public ActionResult SignOut()
        {
            Session["User"] = null;
            return RedirectToAction("Index", "Restaurant");
        }

        [HttpGet]
        public ActionResult GuestLogin()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        [ActionName("GuestLogin")]
        public JsonResult GuestLoginPost()
        {
            var phone = Request.Form["Phone"]?.Trim();
            var address = Request.Form["Address"]?.Trim();

            if(string.IsNullOrEmpty(phone))
            {
                return Json(new
                {
                    success = false,
                    message = "Please enter your phone number!",
                    typeError = "phoneError"
                });
            }

            if (!Regex.IsMatch(phone, @"^(0|\+84)[3|5|7|8|9][0-9]{8}$"))
            {
                return Json(new
                {
                    success = false,
                    message = "The phone number format is incorrect!",
                    typeError = "phoneError"
                });
            }

            if(string.IsNullOrEmpty(address))
            {
                return Json(new
                {
                    success = false,
                    message = "Please enter your address",
                    typeError = "addressError"
                });
            }

            var guestInfo = new Dictionary<string, string>
            {
                { "Phone", phone },
                { "Address", address }
            };
            Session["Guest"] = guestInfo;

            return Json(new { 
                
                success = true

            });
        }
    }
}