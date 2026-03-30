using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class CustomerBookingController : Controller
    {

        private dbBFoodDataContext _db = new dbBFoodDataContext();

        [HttpGet]
        public JsonResult GetCustomerBooking(string filter = "All")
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
                }, JsonRequestBehavior.AllowGet);
            }

            var bookings = (from b in _db.Bookings
                            join d in _db.DeliveryInfors on b.InforID equals d.InforID
                            where b.CustomerID == customer.CustomerID
                            select new
                            {
                                b.BookingDate,
                                b.DeliveryDate,
                                b.OrderStatus,
                                b.CustomerRequirement,
                                b.IsShip,
                                b.IsPayment,
                                b.PaymentMethod,
                                d.CustomerName,
                                d.Phone,
                                d.CustomerAddress,
                                b.BookingID
                            }).AsEnumerable()
                            .Select(b => new CustomerBooking
                            {
                                BookingId = b.BookingID,
                                BookingDate = b.BookingDate,
                                DeliveryDate = b.DeliveryDate,
                                OrderStatus = b.OrderStatus,
                                CustomerRequirement = b.CustomerRequirement,
                                Recipient = b.CustomerName,
                                Phone = b.Phone,
                                DeliveryAddress = b.CustomerAddress,
                                IsShip = b.IsShip,
                                IsPayment = b.IsPayment,
                                PaymentMethod = b.PaymentMethod,

                                Products = _db.BookingDetails
                                .Where(bd => bd.BookingID == b.BookingID)
                                .AsEnumerable()
                                .Select(bd =>
                                {
                                    var item = bd.ItemType == "meals"
                                    ? (from f in _db.Foods
                                       where f.FoodID == bd.ProductID
                                       select new
                                       {
                                           Name = f.FoodName,
                                           Cover = f.FoodCover,
                                           Type = f.PeriodMeal,
                                           Category = f.Category
                                       }).FirstOrDefault()
                                    : (from dr in _db.Drinks
                                       where dr.DrinkID == bd.ProductID
                                       select new
                                       {
                                           Name = dr.DrinkName,
                                           Cover = dr.DrinkCover,
                                           Type = dr.DrinkType,
                                           Category = dr.Category
                                       }).FirstOrDefault();
                                    return new Product
                                    {
                                        ProductId = bd.ProductID,
                                        Name = item?.Name ?? "Unknown",
                                        CoverUrl = item?.Cover ?? "",
                                        Price = bd.Price,
                                        Quantity = bd.Quantity,
                                        ItemType = bd.ItemType,
                                        Category = item?.Category ?? "",
                                        Type = item?.Type ?? ""
                                    };
                                }).ToList()
                            });


            if(filter.Equals("Processing"))
            {
                bookings = bookings.Where(b => b.OrderStatus.Equals("Processing"));
            }
            else if(filter.Equals("OutForDelivery"))
            {
                bookings = bookings.Where(b => b.OrderStatus.Equals("Out for delivery"));
            }
            else if(filter.Equals("Completed"))
            {
                bookings = bookings.Where(b => b.OrderStatus.Equals("Delivered") && b.IsPayment == true);
            }

            return Json(new
            {
                success = true,
                data = bookings.OrderByDescending(b => b.DeliveryDate)
            }, JsonRequestBehavior.AllowGet);
        }


        [HttpGet]
        public JsonResult GetCustomerReservation(string filter = "All")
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
                }, JsonRequestBehavior.AllowGet);
            }

            var reservations = (from b in _db.BookingTables
                                join t in _db.TimeSlots on b.TimeSlotID equals t.TimeSlotID
                                join d in _db.BookingTableDetails on b.BookingTableID equals d.BookingTableID into bookingDetails
                                from d in bookingDetails.DefaultIfEmpty()
                                join tr in _db.TableRestaurants on d.TableID equals tr.TableID into tables
                                from tr in tables.DefaultIfEmpty()
                                where b.CustomerID != null && b.CustomerID == customer.CustomerID
                                select new
                                {
                                    b.BookingTableID,
                                    b.GuestName,
                                    b.GuestEmail,
                                    b.GuestPhone,
                                    b.GuestCount,
                                    b.BookingDate,
                                    BookingTime = t.Label,
                                    b.IsPayment,
                                    b.CreatedAt,
                                    b.Note,
                                    b.BookingStatus,
                                    TableCode = tr.TableCode
                                }).AsEnumerable()
                                .Select(b => new CustomerReservation
                                {
                                    BookingTableId = b.BookingTableID,
                                    GuestName = b.GuestName,
                                    GuestEmail = b.GuestEmail,
                                    GuestPhone = b.GuestPhone,
                                    GuestCount = b.GuestCount,
                                    BookingDate = b.BookingDate,
                                    BookingTime = b.BookingTime,
                                    IsPayment = b.IsPayment,
                                    CreateAt = b.CreatedAt,
                                    Note = b.Note,
                                    BookingStatus = b.BookingStatus,
                                    TableCode = b.TableCode,

                                    Menu = _db.BookingTableMenuDetails
                                    .Where(m => m.BookingTableID == b.BookingTableID)
                                    .AsEnumerable()
                                    .Select(m =>
                                    {
                                        var item = m.ItemType == "meals"
                                            ? (from f in _db.Foods
                                               where f.FoodID == m.MenuItemID
                                               select new
                                               {
                                                   Name = f.FoodName,
                                                   Cover = f.FoodCover,
                                                   Type = f.PeriodMeal,
                                                   Category = f.Category
                                               }).FirstOrDefault()
                                            : (from d in _db.Drinks
                                               where d.DrinkID == m.MenuItemID
                                               select new
                                               {
                                                   Name = d.DrinkName,
                                                   Cover = d.DrinkCover,
                                                   Type = d.DrinkType,
                                                   Category = d.Category
                                               }).FirstOrDefault();

                                        return new Product
                                        {
                                            ProductId = m.MenuItemID,
                                            Name = item?.Name ?? "Unknown",
                                            CoverUrl = item?.Cover ?? "",
                                            Price = m.UnitPrice,
                                            Quantity = m.Quantity,
                                            ItemType = m.ItemType,
                                            Category = item?.Category ?? "",
                                            Type = item?.Type ?? ""
                                        };
                                    }).ToList()
                                });

            if (filter.Equals("Pending"))
            {
                reservations = reservations.Where(r => r.BookingStatus.Equals("Pending"));
            }
            else if (filter.Equals("Confirmed"))
            {
                reservations = reservations.Where(r => r.BookingStatus.Equals("Confirmed"));
            }
            else if (filter.Equals("Cancelled"))
            {
                reservations = reservations.Where(r => r.BookingStatus.Equals("Cancelled"));
            }

            return Json(new
            {
                success = true,
                data = reservations.OrderByDescending(r => r.CreateAt)
            }, JsonRequestBehavior.AllowGet);
        }


    }
}