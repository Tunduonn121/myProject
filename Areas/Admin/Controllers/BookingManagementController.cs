using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Areas.Admin.Controllers
{
    public class BookingManagementController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        private bool IsAdminLogin()
        {
            return Session["Admin"] != null;
        }

        [HttpGet]
        public JsonResult GetAllCustomerBookings()
        {
            var allMeals = _db.Foods.Select(m => new
            {
                ProductId = m.FoodID,
                Name = m.FoodName,
                CoverUrl = m.FoodCover,
                Type = m.PeriodMeal,
                Category = m.Category,
                Price = m.Price,
                Ingredients = m.Ingredients,
                ProductStatus = m.IsDisable ? "Disabled" : "Active",
                ItemType = "meals"
            });

            var allDrinks = _db.Drinks.Select(d => new
            {
                ProductId = d.DrinkID,
                Name = d.DrinkName,
                CoverUrl = d.DrinkCover,
                Type = d.DrinkType,
                Category = d.Category,
                Price = d.Price,
                Ingredients = d.Ingredients,
                ProductStatus = d.IsDisable ? "Disabled" : "Active",
                ItemType = "drinks"
            });

            var allProducts = allMeals.Concat(allDrinks).ToList();

            var raw = (from b in _db.Bookings
                       join df in _db.DeliveryInfors on b.InforID equals df.InforID
                       join bd in _db.BookingDetails on b.BookingID equals bd.BookingID
                       select new
                       {
                           b.BookingID,
                           b.BookingDate,
                           b.DeliveryDate,
                           b.IsShip,
                           b.IsPayment,
                           b.PaymentMethod,
                           b.OrderStatus,
                           b.CustomerRequirement,
                           df.CustomerName,
                           df.Phone,
                           df.CustomerAddress,
                           bd.ProductID,
                           bd.ItemType,
                           bd.Quantity,
                           bd.Price
                       }).ToList();

            var result = raw
                .GroupBy(x => x.BookingID)
                .Select(g => new CustomerBooking
                {
                    BookingId = g.Key,
                    BookingDate = g.First().BookingDate,
                    DeliveryDate = g.First().DeliveryDate,
                    IsShip = g.First().IsShip,
                    IsPayment = g.First().IsPayment,
                    PaymentMethod = g.First().PaymentMethod,
                    OrderStatus = g.First().OrderStatus,
                    CustomerRequirement = g.First().CustomerRequirement,
                    Recipient = g.First().CustomerName,
                    Phone = g.First().Phone,
                    DeliveryAddress = g.First().CustomerAddress,
                    Products = g.Select(item =>
                    {
                        var prod = allProducts.FirstOrDefault(p => p.ProductId == item.ProductID && p.ItemType == item.ItemType);
                        return new Product
                        {
                            ProductId = item.ProductID,
                            ItemType = item.ItemType,
                            Quantity = item.Quantity,
                            Price = item.Price,
                            Name = prod?.Name,
                            CoverUrl = prod?.CoverUrl,
                            Type = prod?.Type,
                            Category = prod?.Category,
                            ProductStatus = prod?.ProductStatus
                        };
                    }).ToList()
                }).ToList();

            return Json(result, JsonRequestBehavior.AllowGet);
        }


        [HttpPost]
        public JsonResult DeleteProductFromBooking(int bookingId, int productId, string itemType)
        {
            try
            {
                using (var db = new dbBFoodDataContext())
                {
                    var item = db.BookingDetails
                                 .FirstOrDefault(d => d.BookingID == bookingId
                                                   && d.ProductID == productId
                                                   && d.ItemType == itemType);

                    if (item != null)
                    {
                        db.BookingDetails.DeleteOnSubmit(item);
                        db.SubmitChanges();
                        return Json(new { success = true, message = "Deleted successfully" });
                    }

                    return Json(new { success = false, message = "Item not found" });
                }
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Error: " + ex.Message });
            }
        }

        [HttpPost]
        public JsonResult UpdateOrderStatus(int bookingId, string newStatus)
        {
            try
            {
                var booking = _db.Bookings.FirstOrDefault(b => b.BookingID == bookingId);
                if (booking == null)
                    return Json(new { success = false, message = "Booking not found" });

                booking.OrderStatus = newStatus;
                booking.IsPayment = string.Equals(newStatus, "Delivered", StringComparison.OrdinalIgnoreCase);
                booking.IsShip = string.Equals(newStatus, "Delivered", StringComparison.OrdinalIgnoreCase);
                _db.SubmitChanges();

                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        public ActionResult TableOfBookings()
        {
            if(!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }
            return View();
        }

        [HttpGet]
        public JsonResult GetAllBookingTables()
        {
            var bookings = (from bt in _db.BookingTables
                            join ts in _db.TimeSlots on bt.TimeSlotID equals ts.TimeSlotID
                            select new CustomerReservation
                            {
                                BookingTableId = bt.BookingTableID,
                                GuestName = bt.GuestName,
                                GuestEmail = bt.GuestEmail,
                                GuestPhone = bt.GuestPhone,
                                GuestCount = bt.GuestCount,
                                BookingDate = bt.BookingDate,
                                BookingTime = ts.Label,
                                IsPayment = bt.IsPayment,
                                CreateAt = bt.CreatedAt,
                                Note = bt.Note,
                                BookingStatus = bt.BookingStatus,

                                TableCode = string.Join(", ",
                                    (from btd in _db.BookingTableDetails
                                     join tr in _db.TableRestaurants on btd.TableID equals tr.TableID
                                     where btd.BookingTableID == bt.BookingTableID
                                     select tr.TableCode).Distinct()),

                                Menu = (from m in _db.BookingTableMenuDetails
                                        where m.BookingTableID == bt.BookingTableID
                                        join f in _db.Foods on m.MenuItemID equals f.FoodID into foodJoin
                                        from f in foodJoin.DefaultIfEmpty()
                                        join d in _db.Drinks on m.MenuItemID equals d.DrinkID into drinkJoin
                                        from d in drinkJoin.DefaultIfEmpty()
                                        select new Product
                                        {
                                            ProductId = m.MenuItemID,
                                            Name = m.ItemType == "meals" ? f.FoodName :
                                                   m.ItemType == "drinks" ? d.DrinkName : null,
                                            CoverUrl = m.ItemType == "meals" ? f.FoodCover :
                                                       m.ItemType == "drinks" ? d.DrinkCover : null,
                                            Price = m.UnitPrice,
                                            Quantity = m.Quantity,
                                            ItemType = m.ItemType,
                                            Category = m.ItemType == "meals" ? f.Category :
                                                       m.ItemType == "drinks" ? d.Category : null
                                        }).ToList()
                            }).ToList();

            return Json(new { success = true, data = bookings }, JsonRequestBehavior.AllowGet);
        }

        [HttpGet]
        public JsonResult SearchMenuItems(string query)
        {
            var meals = _db.Foods
                .Where(f => !f.IsDisable && f.FoodName.Contains(query))
                .Select(f => new Product
                {
                    ProductId = f.FoodID,
                    Name = f.FoodName,
                    CoverUrl = f.FoodCover,
                    Type = f.PeriodMeal,
                    Category = f.Category,
                    Price = f.Price,
                    ItemType = "meals",
                    ProductStatus = "Available"
                });

            var drinks = _db.Drinks
                .Where(d => !d.IsDisable && d.DrinkName.Contains(query))
                .Select(d => new Product
                {
                    ProductId = d.DrinkID,
                    Name = d.DrinkName,
                    CoverUrl = d.DrinkCover,
                    Type = d.DrinkType,
                    Category = d.Category,
                    Price = d.Price,
                    ItemType = "drinks",
                    ProductStatus = "Available"
                });

            var results = meals.Concat(drinks).ToList();
            return Json(results, JsonRequestBehavior.AllowGet);
        }

        [HttpPost]
        public JsonResult AddMenuDetail(int bookingTableId, List<Product> items)
        {
            try
            {
                foreach (var item in items)
                {
                    var detail = new BookingTableMenuDetail
                    {
                        BookingTableID = bookingTableId,
                        MenuItemID = item.ProductId,
                        Quantity = (int)item.Quantity,
                        UnitPrice = (decimal)item.Price,
                        ItemType = item.ItemType
                    };

                    _db.BookingTableMenuDetails.InsertOnSubmit(detail);
                }

                _db.SubmitChanges();

                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        public ActionResult TableOfReservations()
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }
            return View();
        }

        [HttpGet]
        public JsonResult GetAvailableTables(DateTime? bookingDate, string timeLabel)
        {
            try
            {
                // Tìm TimeSlot tương ứng với label
                var timeSlot = _db.TimeSlots.FirstOrDefault(t => t.Label.Equals(timeLabel));
                if (timeSlot == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Time slot not found"
                    }, JsonRequestBehavior.AllowGet);
                }

                // Lấy danh sách các TableID đã được đặt vào cùng ngày và cùng khung giờ (Confirmed)
                var dateOnly = bookingDate.Value.Date;
                var bookedTableIds = (from detail in _db.BookingTableDetails
                                      join booking in _db.BookingTables
                                          on detail.BookingTableID equals booking.BookingTableID
                                      where booking.BookingDate == dateOnly
                                            && booking.TimeSlotID == timeSlot.TimeSlotID
                                            && booking.BookingStatus == "Confirmed"
                                            && detail.TableID != null
                                      select detail.TableID).Distinct().ToList();

                // Lọc các bàn chưa bị đặt
                var availableTables = _db.TableRestaurants
                    .Where(t => !bookedTableIds.Contains(t.TableID))
                    .Select(t => new
                    {
                        t.TableID,
                        t.TableCode,
                        t.Area,
                        t.Capacity
                    }).ToList();

                return Json(new
                {
                    success = true,
                    data = availableTables,
                    testData = bookedTableIds, 
                    idTimeSlot = timeSlot.TimeSlotID,
                    bookingDateTest = bookingDate,
                }, JsonRequestBehavior.AllowGet);
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpPost]
        public JsonResult AssignTableToBooking(int bookingTableId, int tableId)
        {
            try
            {
                // Tìm bản ghi đã có theo BookingTableID
                var existingDetail = _db.BookingTableDetails
                    .FirstOrDefault(x => x.BookingTableID == bookingTableId);

                if (existingDetail != null)
                {
                    // Nếu đã có -> cập nhật TableID
                    existingDetail.TableID = tableId;
                }
                else
                {
                    // Nếu chưa có -> tạo mới
                    var newDetail = new BookingTableDetail
                    {
                        BookingTableID = bookingTableId,
                        TableID = tableId
                    };
                    _db.BookingTableDetails.InsertOnSubmit(newDetail);
                }

                _db.SubmitChanges();
                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        public JsonResult UpdateBookingStatus(int bookingTableId, string bookingStatus)
        {
            try
            {
                var booking = _db.BookingTables.FirstOrDefault(b => b.BookingTableID == bookingTableId);
                if (booking == null)
                {
                    return Json(new { success = false, message = "Không tìm thấy đơn đặt bàn." });
                }

                booking.BookingStatus = bookingStatus;
                _db.SubmitChanges();

                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Lỗi hệ thống: " + ex.Message });
            }
        }

        [HttpPost]
        public JsonResult UpdatePaymentStatus(int bookingTableId, bool isPayment)
        {
            try
            {
                var booking = _db.BookingTables.FirstOrDefault(b => b.BookingTableID == bookingTableId);
                if (booking == null)
                {
                    return Json(new { success = false, message = "Không tìm thấy đơn đặt bàn." });
                }

                booking.IsPayment = isPayment;
                _db.SubmitChanges();

                return Json(new { success = true });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Lỗi hệ thống: " + ex.Message });
            }
        }
    }
}