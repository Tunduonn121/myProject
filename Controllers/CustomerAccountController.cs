using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Linq.Expressions;
using System.Runtime.Remoting.Messaging;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class CustomerAccountController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        private bool isUserLoggin()
        {
            return Session["User"] != null;
        }

        [HttpGet]
        public ActionResult Account()
        {
            if (Session.IsNewSession || !isUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }
            return View();
        }

        private string MaskEmail(string email)
        {
            var altIndex = email.IndexOf("@");
            if (altIndex <= 2) return email;

            string visible = email.Substring(0, 2);
            string masked = new string('*', altIndex - 2);
            string domain = email.Substring(altIndex);

            return visible + masked + domain;
        }

        private string MaskPhone(string phone)
        {
            if (string.IsNullOrEmpty(phone) || phone.Length <= 2) return phone;
            return new string('*', phone.Length - 2) + phone.Substring(phone.Length - 2);
        }

        [HttpGet]
        public JsonResult GetCustomerProfile()
        {
            if (!isUserLoggin())
            {
                return Json(new { success = false, message = "User not logged in" }, JsonRequestBehavior.AllowGet);
            }
            var customer = (Customer)Session["User"];
            return Json(new
            {
                success = true,
                data = new
                {
                    customer.CustomerID,
                    customer.CustomerName,
                    maskedEmail = MaskEmail(customer.Email),
                    customer.Email,
                    maskedPhone = MaskPhone(customer.Phone),
                    customer.Phone,
                    customer.DOB,
                    CustomerCover = Url.Content(string.IsNullOrWhiteSpace(customer.CustomerCover)
                    ? "~/Content/images/customers/unknownUserCover.jpg" 
                    : customer.CustomerCover)
                }
            }, JsonRequestBehavior.AllowGet);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult UpdateProfile()
        {
            if (!isUserLoggin())
            {
                return Json(new { success = false, message = "User not logged in" });
            }

            var name = Request.Form["CustomerName"]?.Trim();
            var dob = Request.Form["DOB"]?.Trim();
            var cover = Request.Files["CustomerCover"];

            if(string.IsNullOrWhiteSpace(name))
            {
                return Json(new
                {
                    success = false,
                    message = "Please Enter your name!",
                    typeError = "nameError"
                });
            }

            if (name.Length < 2 ||  name.Length > 50 || !Regex.IsMatch(name, @"^[a-zA-Z\sÀ-ỹ\-]+$") || name.Distinct().Count() == 1)
            {
                return Json(new
                {
                    success = false,
                    message = "Name must be 2–50 characters long, contain only letters, spaces or dashes, and not consist of repeated characters.",
                    typeError = "nameError"
                });
            }

            var cus = (Customer)Session["User"];

            var dbCus = this._db.Customers.FirstOrDefault(c => c.CustomerID == cus.CustomerID);
            if (dbCus == null)
            {
                return Json(new { success = false, message = "User account not found in the system." });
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

            dbCus.CustomerName = name;
            if(!string.IsNullOrWhiteSpace(dob) && DateTime.TryParse(dob, out var parsedDob))
            {
                dbCus.DOB = parsedDob;
            }
            if(coverPath != null)
            {
                dbCus.CustomerCover = coverPath;
            }
            try
            {
                _db.SubmitChanges();
                Session["User"] = dbCus;
                return Json(new
                {
                    success = true,
                    message = "Profile updated successfully."
                });
            } 
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "An error occurred while updating the profile.",
                    error = ex.Message
                });
            }
        }

        [HttpGet]
        public ActionResult VerifyToChangeEmail()
        {
            if(!isUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }
            return View();
        }

        [HttpPost]
        [ActionName("VerifyToChangeEmail")]
        [ValidateAntiForgeryToken]
        public JsonResult VerifyToChangeEmailPost()
        {

            if (!isUserLoggin())
            {
                return Json(new { 
                    success = false, 
                    message = "User not logged in" ,
                    typeError = "logginError",
                    redirectUrl = Url.Action("Login", "User")
                });
            }

            var password = Request.Form["CustomerPassword"].Trim();

            if (string.IsNullOrWhiteSpace(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Please Enter your password!",
                    typeError = "passwordError"
                });
            }

            var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\S]{8,20}$");
            if (!passwordRegex.IsMatch(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Password must be 8–20 characters with uppercase, lowercase and a number.",
                    typeError = "passwordError"
                });
            }

            var cus = (Customer)Session["User"];

            if(!cus.CustomerPassword.Equals(password))
            {
                return Json(new
                {
                    success = false,
                    message = "The password you entered is incorrect.",
                    typeError = "passwordError"
                });
            }

            return Json(new
            {
                success = true,
                redirectUrl = Url.Action("ChangeEmail", "CustomerAccount")
            });
        }


        [HttpGet]
        public ActionResult ChangeEmail()
        {
            if(!isUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }
            ViewBag.Customer = (Customer)Session["User"];
            return View();
        }

        [HttpPost]
        [ActionName("ChangeEmail")]
        [ValidateAntiForgeryToken]
        public JsonResult ChangeEmailPost()
        {

            if (!isUserLoggin())
            {
                return Json(new
                {
                    success = false,
                    message = "User not logged in",
                    typeError = "logginError",
                    redirectUrl = Url.Action("Login", "User")
                });
            }

            var email = Request.Form["Email"].Trim();
            if(string.IsNullOrWhiteSpace(email))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your new email please!",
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
            var cus = (Customer)Session["User"];

            var emailExists = _db.Customers.FirstOrDefault(c => c.Email.Equals(email));
            if (emailExists != null)
            {
                return Json(new
                {
                    success = false,
                    message = "This email is already in use.",
                    typeError = "emailError"
                });
            }

            var cusDb = this._db.Customers.FirstOrDefault(c => c.CustomerID == cus.CustomerID);
            if(cusDb == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Customer not found!",
                    typeError = "dbCustomerError"
                });
            }

            cusDb.Email = email;
            this._db.SubmitChanges();
            Session["User"] = cusDb;

            return Json(new
            {
                success = true,
                message = "Your email has been updated successfully.",
                redirectUrl = Url.Action("Account", "CustomerAccount")
            });

        }

        [HttpGet]
        public ActionResult VerifyToChangePhone()
        {
            if (!isUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }
            return View();
        }

        [HttpPost]
        [ActionName("VerifyToChangePhone")]
        [ValidateAntiForgeryToken]
        public JsonResult VerifyToChangePhonePost()
        {
            if (!isUserLoggin())
            {
                return Json(new
                {
                    success = false,
                    message = "User not logged in",
                    typeError = "logginError",
                    redirectUrl = Url.Action("Login", "User")
                });
            }

            var password = Request.Form["CustomerPassword"].Trim();

            if(string.IsNullOrWhiteSpace(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Please Enter your password!",
                    typeError = "passwordError"
                });
            }

            var passwordRegex = new Regex(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\S]{8,20}$");
            if (!passwordRegex.IsMatch(password))
            {
                return Json(new
                {
                    success = false,
                    message = "Password must be 8–20 characters with uppercase, lowercase and a number.",
                    typeError = "passwordError"
                });
            }

            var cus = (Customer)Session["User"];

            if (!cus.CustomerPassword.Equals(password))
            {
                return Json(new
                {
                    success = false,
                    message = "The password you entered is incorrect.",
                    typeError = "passwordError"
                });
            }

            return Json(new
            {
                success = true,
                redirectUrl = Url.Action("ChangePhone", "CustomerAccount")
            });
        }

        [HttpGet]
        public ActionResult ChangePhone()
        {
            if (!isUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }
            ViewBag.Customer = (Customer)Session["User"];
            return View();
        }

        [HttpPost]
        [ActionName("ChangePhone")]
        [ValidateAntiForgeryToken]
        public JsonResult ChangePhonePost()
        {
            if (!isUserLoggin())
            {
                return Json(new
                {
                    success = false,
                    message = "User not logged in",
                    typeError = "logginError",
                    redirectUrl = Url.Action("Login", "User")
                });
            }

            var phone = Request.Form["Phone"].Trim();
            if (string.IsNullOrWhiteSpace(phone))
            {
                return Json(new
                {
                    success = false,
                    message = "Enter your new phone number please!",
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
            var cus = (Customer)Session["User"];

            var phonelExists = _db.Customers.FirstOrDefault(c => c.Phone.Equals(phone));
            if (phonelExists != null)
            {
                return Json(new
                {
                    success = false,
                    message = "This phone number is already in use.",
                    typeError = "phoneError"
                });
            }

            var cusDb = this._db.Customers.FirstOrDefault(c => c.CustomerID == cus.CustomerID);
            if (cusDb == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Customer not found!",
                    typeError = "dbCustomerError"
                });
            }

            cusDb.Phone = phone;
            this._db.SubmitChanges();
            Session["User"] = cusDb;

            return Json(new
            {
                success = true,
                message = "Your phone number has been updated successfully.",
                redirectUrl = Url.Action("Account", "CustomerAccount")
            });
        }

        [HttpGet]
        public ActionResult CustomerProfile()
        {
            if(!isUserLoggin())
            {
                return new HttpStatusCodeResult(401);
            }
            return PartialView("_Profile");
        }

        [HttpGet]
        public ActionResult CustomerAddress()
        {
            if(!isUserLoggin())
            {
                return new HttpStatusCodeResult(401);
            }
            return PartialView("_Address");
        }

        [HttpGet]
        public ActionResult ChangePassword()
        {
            if (!isUserLoggin())
            {
                return new HttpStatusCodeResult(401);
            }
            return PartialView("_ChangePassword");
        }

        [HttpGet]
        public ActionResult CustomerBooking()
        {
            if (!isUserLoggin())
            {
                return new HttpStatusCodeResult(401);
            }
            return PartialView("_Booking");
        }

        [HttpGet]
        public ActionResult CustomerReservation()
        {
            if(!isUserLoggin())
            {
                return new HttpStatusCodeResult(401);
            }
            return PartialView("_Reservation");
        }

        [HttpGet]
        public ActionResult CustomerEvent()
        {
            if (!isUserLoggin())
            {
                return new HttpStatusCodeResult(401);
            }
            return PartialView("_Event");
        }
    }
}