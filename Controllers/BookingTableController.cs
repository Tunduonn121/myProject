using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class BookingTableController : Controller
    {

        private dbBFoodDataContext _db = new dbBFoodDataContext();

        public ActionResult BookingTableForm()
        {
            ViewBag.Customer = Session["User"] != null ? (Customer)Session["User"] : null;
            return View();
        }

        [HttpGet]
        public JsonResult GetTimeSlot(DateTime bookingDate, int capacity)
        {
            var allQualifiedTables = this._db.TableRestaurants
                .Where(t => t.Capacity >= capacity)
                .Select(t => t.TableID)
                .ToList();


            var fullSlotIds = this._db.BookingTables
                .Where(bt => bt.BookingDate == bookingDate)
                .Join(this._db.BookingTableDetails,
                    bt => bt.BookingTableID,
                    btd => btd.BookingTableID,
                    (bt, btd) => new
                    {
                        bt.TimeSlotID,
                        btd.TableID
                    })
                .Where(x => x.TableID != null && allQualifiedTables.Contains(x.TableID.Value))
                .GroupBy(x => x.TimeSlotID)
                .Where(g => g.Select(x => x.TableID).Distinct().Count() >= allQualifiedTables.Count)
                .Select(g => g.Key)
                .ToList();


            TimeSpan currentTime = DateTime.Now.TimeOfDay;
            bool isToday = bookingDate.Date == DateTime.Now.Date;

            var availableTimeSlotQuery = this._db.TimeSlots
                .Where(ts => !fullSlotIds.Contains(ts.TimeSlotID));

            if(isToday)
            {
                availableTimeSlotQuery = availableTimeSlotQuery.Where(ts => ts.StartTime > currentTime);
            }

            var availableTimeSlots = availableTimeSlotQuery
                .OrderBy(ts => ts.StartTime)
                .Select(ts => new
                {
                    ts.TimeSlotID,
                    ts.Label
                }).ToList();

            if(!availableTimeSlots.Any())
            {
                return Json(new
                {
                    success = false,
                    message = "Please choose another date and time"
                }, JsonRequestBehavior.AllowGet);
            }

            return Json(new
            {
                success = true,
                data = availableTimeSlots
            }, JsonRequestBehavior.AllowGet);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult SubmitBookingTableForm()
        {

            try
            {
                var name = Request.Form["GuestName"].Trim();
                var email = Request.Form["GuestEmail"].Trim();
                var phone = Request.Form["GuestPhone"].Trim();
                var guestCount = Request.Form["GuestCount"].Trim();
                var bookingDate = Request.Form["BookingDate"].Trim();
                var timeSlotId = Request.Form["TimeSlotID"].Trim();
                var note = Request.Form["Note"].Trim();
                var acceptMail = Request.Form["AcceptedEmail"] == "on";


                bool isEmptyName = string.IsNullOrWhiteSpace(name);
                bool isEmptyMail = string.IsNullOrWhiteSpace(email);
                bool isEmptyPhone = string.IsNullOrWhiteSpace(phone);
                bool isEmptyGuestCount = string.IsNullOrWhiteSpace(guestCount);
                bool isEmptyBookingDate = string.IsNullOrWhiteSpace(bookingDate);
                bool isEmptyTimeSlotId = string.IsNullOrWhiteSpace(timeSlotId);

                if (isEmptyName || isEmptyMail || isEmptyPhone || isEmptyGuestCount || isEmptyBookingDate || isEmptyTimeSlotId)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Oops! Looks like you missed some fields. Please check and try again.",
                        typeError = "fulfillError"
                    });
                }

                if (!Regex.IsMatch(email, @"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Your email format is incorrect!",
                        typeError = "guestEmailError"
                    });
                }

                if (!Regex.IsMatch(phone, @"^(0|\+84)[3|5|7|8|9][0-9]{8}$"))
                {
                    return Json(new
                    {
                        success = false,
                        message = "The phone number format is incorrect!",
                        typeError = "guestPhoneError"
                    });
                }

                if (!int.TryParse(guestCount, out var parsedGuestCount))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please enter a valid number of guests.",
                        typeError = "guestCountError"
                    });
                }

                if (!DateTime.TryParse(bookingDate, out var parsedBookingDate))
                {
                    return Json(new
                    {
                        success = false,
                        message = "The booking date format is invalid.",
                        typeError = "dateTimeError"
                    });
                }

                if (parsedBookingDate.Date < DateTime.Now.Date)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Booking for a past date is not allowed.",
                        typeError = "dateTimeError"
                    });
                }

                if (!int.TryParse(timeSlotId, out var parsedTimeSlotId))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please, select valid time slot",
                        typeError = "timeSlotIdError"
                    });
                }


                var customer = Session["User"] != null ? (Customer)Session["User"] : null;
                var bookingTable = new BookingTable();
                var bookingTableDetail = new BookingTableDetail();
                if (customer != null)
                {
                    bookingTable.CustomerID = customer.CustomerID;
                }

                bookingTable.GuestName = name;
                bookingTable.GuestEmail = email;
                bookingTable.GuestPhone = phone;
                bookingTable.GuestCount = parsedGuestCount;
                bookingTable.BookingDate = parsedBookingDate;
                bookingTable.TimeSlotID = parsedTimeSlotId;
                bookingTable.Note = note;
                bookingTable.IsPayment = false;
                bookingTable.CreatedAt = DateTime.Now;
                bookingTable.BookingStatus = "Pending";

                this._db.BookingTables.InsertOnSubmit(bookingTable);
                this._db.SubmitChanges();

                bookingTableDetail.BookingTableID = bookingTable.BookingTableID;

                this._db.BookingTableDetails.InsertOnSubmit(bookingTableDetail);
                this._db.SubmitChanges();

                if (acceptMail)
                {
                    string createdAt = DateTime.Now.ToString("dd/MM/yyyy HH:mm");
                    var timeSlotLabel = _db.TimeSlots
                        .Where(t => t.TimeSlotID == bookingTable.TimeSlotID)
                        .Select(t => t.Label)
                        .FirstOrDefault();

                   string contentCustomer = System.IO.File.ReadAllText(Server.MapPath("~/Content/templates/send3.html"));
                    contentCustomer = contentCustomer.Replace("{{GuestName}}", name);
                    contentCustomer = contentCustomer.Replace("{{GuestEmail}}", email);
                    contentCustomer = contentCustomer.Replace("{{GuestPhone}}", phone);
                    contentCustomer = contentCustomer.Replace("{{GuestCount}}", guestCount);
                    contentCustomer = contentCustomer.Replace("{{BookingDate}}", bookingDate);
                    contentCustomer = contentCustomer.Replace("{{TimeSlotLabel}}", timeSlotLabel);
                    contentCustomer = contentCustomer.Replace("{{Note}}", string.IsNullOrWhiteSpace(note) ? "No additional notes." : note);
                    contentCustomer = contentCustomer.Replace("{{CreatedAt}}", createdAt);
                    contentCustomer = contentCustomer.Replace("{{Year}}", DateTime.Now.Year.ToString());
                    myProject.Common.Common.SendMail("Bfood Restaurant", "Your Table Reservation at Bfood is Received!", contentCustomer, bookingTable.GuestEmail);
                }

                return Json(new
                {
                    success = true,
                    message = "Submit successfully!",
                    redirect = Url.Action("ConfirmBookingTable", "BookingTable")
                });
            } catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "Server Error: " + ex.Message,
                    typeError = "serverError"
                });
            }
        }

        public ActionResult ConfirmBookingTable()
        {
            return View();
        }

    }
}