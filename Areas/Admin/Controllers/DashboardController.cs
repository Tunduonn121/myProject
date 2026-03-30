using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Areas.Admin.Controllers
{
    
    public class DashboardController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();
        // GET: Admin/Dashboard

        [HttpGet]
        public ActionResult AdminLogin()
        {
            return View();
        }

        [HttpPost]
        [ActionName("AdminLogin")]
        [ValidateAntiForgeryToken]
        public JsonResult AdminLoginPost()
        {
            try
            {
                var phone = Request.Form["Phone"];
                var password = Request.Form["CustomerPassword"];
                if (string.IsNullOrWhiteSpace(phone))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please, Enter your phone number!",
                        typeError = "phoneError"
                    });
                }

                if (string.IsNullOrWhiteSpace(password))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please, Enter your password!",
                        typeError = "passwordError"
                    });
                }

                var user = this._db.Customers.FirstOrDefault(u => u.Phone.Equals(phone) && u.CustomerPassword.Equals(password));
                if (user == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "This account is not exist",
                        typeError = "accountError"
                    });
                }

                bool isAdmin = user.CustomerRole != null ? user.CustomerRole.Equals("Admin") : false;
                if (isAdmin == false)
                {
                    return Json(new
                    {
                        success = false,
                        message = "You are not allowed to access to this page",
                        typeError = "accountError"
                    });
                }

                Session["Admin"] = user;
                return Json(new
                {
                    success = true,
                    redirectUrl = Url.Action("Index", "Dashboard", new { area = "Admin" })
                });
            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }

        private bool isAdminLogin()
        {
            return Session["Admin"] != null;
        }

        public ActionResult Index()
        {
            if(!isAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }
            return View();
        }


    }
}