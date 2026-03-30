using System;
using System.Collections.Generic;
using System.Data.Linq;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Areas.Admin.Controllers
{
    public class UserManagementController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();
        private bool IsAdminLogin()
        {
            return Session["Admin"] != null;
        }

        public ActionResult Index()
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }
            var allUser = from users in this._db.Customers select users;
            return View(allUser);
        }

        public JsonResult GetDeliveryInfor(int customerId)
        {

            try
            {

                if(!IsAdminLogin())
                {
                    return Json(new
                    {
                        success = false,
                        message = "Your session has expired",
                        typeError = "sessionExpired",
                        redirectUrl = Url.Action("AdminLogin", "Dashboard")
                    }, JsonRequestBehavior.AllowGet);
                }

                var dbCustomer = this._db.Customers.FirstOrDefault(cus => cus.CustomerID == customerId);
                if(dbCustomer == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Something went wrong! This customer does not exist in the database",
                        typeError = "dbError"
                    }, JsonRequestBehavior.AllowGet);
                }

                var deliveryInfor = this._db.DeliveryInfors
                    .Where(d => d.CustomerID == dbCustomer.CustomerID && d.IsDisabled == false)
                    .ToList()
                    .Select(d => new
                    {
                        d.InforID,
                        d.CustomerName,
                        d.Phone,
                        d.CustomerAddress,
                        d.IsSelect,
                        d.IsDisabled,
                        d.CustomerID
                    });

                return Json(new
                {
                    success = true,
                    data = deliveryInfor
                }, JsonRequestBehavior.AllowGet);
            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.ToString()
                }, JsonRequestBehavior.AllowGet);
            }

        }

        [HttpGet]
        public ActionResult DeleteCustomer(int customerId)
        {

            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var customer = this._db.Customers.FirstOrDefault(cus => cus.CustomerID == customerId);
            if(customer == null)
            {
                TempData["Error"] = "Customer not found or may have been deleted.";
                return RedirectToAction("Index", "UserManagement");
            }
            else
            {
                return View(customer);
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult DisableCustomer(int customerId)
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var customer = _db.Customers.FirstOrDefault(c => c.CustomerID == customerId);
            if (customer != null)
            {
                customer.IsDisable = true;
                _db.SubmitChanges();
                TempData["Success"] = "Customer has been disabled.";
            }

            return RedirectToAction("Index");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult DeleteConfirmed(int customerId)
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var customer = _db.Customers.FirstOrDefault(c => c.CustomerID == customerId);
            if (customer == null)
            {
                TempData["Error"] = "Customer not found.";
                return RedirectToAction("Index");
            }

            var bookings = _db.Bookings.Where(b => b.CustomerID == customerId).ToList();
            foreach (var booking in bookings)
            {
                var bookingDetails = _db.BookingDetails
                    .Where(d => d.BookingID == booking.BookingID).ToList();
                _db.BookingDetails.DeleteAllOnSubmit(bookingDetails);
            }

            _db.Bookings.DeleteAllOnSubmit(bookings);


            var bookingTables = _db.BookingTables.Where(bt => bt.CustomerID == customerId).ToList();
            foreach (var bt in bookingTables)
            {
                var menuDetails = _db.BookingTableMenuDetails
                    .Where(m => m.BookingTableID == bt.BookingTableID).ToList();
                _db.BookingTableMenuDetails.DeleteAllOnSubmit(menuDetails);

                var tableDetails = _db.BookingTableDetails
                    .Where(t => t.BookingTableID == bt.BookingTableID).ToList();
                _db.BookingTableDetails.DeleteAllOnSubmit(tableDetails);
            }


            _db.BookingTables.DeleteAllOnSubmit(bookingTables);


            var deliveries = _db.DeliveryInfors
                .Where(d => d.CustomerID == customerId).ToList();
            _db.DeliveryInfors.DeleteAllOnSubmit(deliveries);


            var feedbacks = _db.FeedBacks
                .Where(f => f.CustomerID == customerId).ToList();
            _db.FeedBacks.DeleteAllOnSubmit(feedbacks);


            _db.Customers.DeleteOnSubmit(customer);

            try
            {
                _db.SubmitChanges();
                TempData["Success"] = "Customer and all related data deleted successfully.";
            }
            catch (ChangeConflictException ex)
            {
                TempData["Error"] = "Conflict error: " + ex.Message;
            }
            catch (Exception ex)
            {
                TempData["Error"] = "Error deleting customer: " + ex.Message;
            }
            finally
            {
                TempData["Debug"] = "SubmitChanges reached.";
            }
            return RedirectToAction("Index");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult RestoreDisable(int customerId)
        {
            var customer = _db.Customers.FirstOrDefault(c => c.CustomerID == customerId);
            if (customer == null)
            {
                TempData["Error"] = "Customer not found.";
                return RedirectToAction("Index");
            }

            customer.IsDisable = false;

            try
            {
                _db.SubmitChanges();
            }
            catch (Exception ex)
            {
                TempData["Error"] = "Error restoring customer: " + ex.Message;
            }

            return RedirectToAction("Index");
        }
    }
}