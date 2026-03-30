using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Mvc;
using Microsoft.Ajax.Utilities;
using myProject.Models;

namespace myProject.Controllers
{
    public class PlaceOrderController : Controller
    {
        // GET: PlaceOrder
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        private bool IsUserLoggin()
        {
            return (Session["User"] != null || Session["Guest"] != null);
        }

        [HttpGet]
        public JsonResult GetPlaceOrderData()
        {
            var lstCart = Session["Cart"] as List<Cart>;

            if(lstCart == null || !lstCart.Any(i => i.isSelected == true))
            {
                return Json(new
                {
                    success = false,
                    message = "No selected items in the cart.",
                    typeError = "emptyCart"
                }, JsonRequestBehavior.AllowGet);
            }

            if (Session["User"] != null)
            {
                var customer = Session["User"] as Customer;
                var deliveryInfor = this._db.DeliveryInfors
                    .Where(i => i.CustomerID == customer.CustomerID)
                    .Select(i => new { 
                        id = i.InforID,
                        name = i.CustomerName,
                        phone = i.Phone,
                        address = i.CustomerAddress,
                        isSelect = i.IsSelect
                    }).ToList();

                return Json(new
                {
                    success = true,
                    isGuest = false,
                    infor = deliveryInfor,
                    defaultInfor = deliveryInfor.FirstOrDefault(i => i.isSelect == true),
                    placeOrderItems = lstCart.Where(i => i.isSelected)
                }, JsonRequestBehavior.AllowGet);

            }
            else if (Session["Guest"] != null)
            {
                var guestInfor = Session["Guest"] as Dictionary<string, string>;
                string guestPhone = guestInfor["Phone"]?.Trim();
                string guestAddress = guestInfor["Address"]?.Trim();

                return Json(new
                {
                    success = true,
                    isGuest = true,
                    infor = new { 
                        name = "Guest",
                        phone = guestPhone,
                        address = guestAddress
                    },

                    placeOrderItems = lstCart.Where(i => i.isSelected)
                }, JsonRequestBehavior.AllowGet);

            }

            return Json(new
            {
                success = false,
                message = "Session expired. Please login or enter your info again.",
                typeError = "sessionExpired"
            }, JsonRequestBehavior.AllowGet);

        }

        [HttpGet]
        public ActionResult PlaceOrder()
        {
            if(!this.IsUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }

            var lstCart = Session["Cart"] as List<Cart>;

            if (lstCart == null)
                return RedirectToAction("Cart", "Cart");

            var lstSelectedCartItem = lstCart.Where(i => i.isSelected == true);

            if (!lstSelectedCartItem.Any())
                return RedirectToAction("Cart", "Cart");

            return View();
        }


        [HttpPost]
        [ActionName("PlaceOrder")]
        public JsonResult PlaceOrderPost(int? inforId, string paymentMethod, TimeSpan deliveryTime, List<Cart> placeOrderItems)
        {

            if (!IsUserLoggin())
            {
                return Json(new
                {
                    success = false,
                    message = "Your session has expired. Please log in again to continue.",
                    typeError = "sessionExpiredError"
                });
            }

            var lstCart = Session["Cart"] as List<Cart>;
            if (lstCart == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Your cart is empty now!",
                    typeError = "emptyCartError"
                });
            }


            if (placeOrderItems == null)
            {
                return Json(new
                {
                    success = false,
                    message = "You need to select items from your cart first",
                    typeError = "emptyPlaceOrderItemsError"
                });
            }

            if (deliveryTime == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Please select your delivery time before placing order",
                    typeError = "deliveryTimeError"
                });
            }
            TimeSpan start = TimeSpan.FromHours(6);
            TimeSpan end = TimeSpan.FromHours(23);

            if (deliveryTime < start || deliveryTime > end)
            {
                return Json(new
                {
                    success = false,
                    message = "Delivery time must be between 6:00 AM and 11:00 PM.",
                    typeError = "deliveryTimeError"
                });
            }

            var validTimehasFoods = placeOrderItems.Any(item => item.itemType == "meals");
            DateTime now = DateTime.Now;
            DateTime deliveryDateTime = DateTime.Today.Add(deliveryTime);

            if (deliveryDateTime < now)
            {
                return Json(new
                {
                    success = false,
                    message = "You can't choose a time in a past.",
                    typeError = "deliveryTimeError"
                });
            }

            //bool isHashMeals = (validTimehasFoods && (deliveryDateTime - now).TotalMinutes >= 120);
            //bool isOnlyDrinks = (!validTimehasFoods && (deliveryDateTime - now).TotalMinutes >= 10);

            //if (!(isHashMeals || isOnlyDrinks))
            //{
            //    return Json(new
            //    {
            //        success = false,
            //        message = "Please select an other delivery time",
            //        typeError = "deliveryTimeError"
            //    });
            //}

            if (validTimehasFoods && (deliveryDateTime - now).TotalMinutes < 120)
            {
                return Json(new
                {
                    success = false,
                    message = "For meals, please select a delivery time at least 2 hours from now.",
                    typeError = "deliveryTimeError"
                });
            }

            if (!validTimehasFoods && (deliveryDateTime - now).TotalMinutes < 10)
            {
                return Json(new
                {
                    success = false,
                    message = "Please choose a delivery time at least 10 minutes from now for drinks.",
                    typeError = "deliveryTimeError"
                });
            }

            // After Checking. The code above, I gonna clean it as soon as posible (extract method)

            Customer user = (Customer)Session["User"];
            Dictionary<string, string> guest = Session["Guest"] as Dictionary<string, string>;
            DeliveryInfor deliveryInfor = new DeliveryInfor();

            var foodItems = placeOrderItems.Where(item => item.itemType == "meals").ToList() ?? new List<Cart>();
            var drinksItems = placeOrderItems.Where(item => item.itemType == "drinks").ToList() ?? new List<Cart>();

            var foodReqs = foodItems
                .Where(i => !string.IsNullOrWhiteSpace(i.customerRequirement))
                .Select(i =>
                {
                    var food = this._db.Foods.FirstOrDefault(f => f.FoodID == i.productId);
                    string note = i.customerRequirement?.Trim() ?? "";
                    return food != null && !string.IsNullOrWhiteSpace(note) ? $"{food.FoodName}: {note}" : null;
                })
                .Where(s => !string.IsNullOrWhiteSpace(s));

            var drinkReqs = drinksItems
                .Where(i => !string.IsNullOrWhiteSpace(i.customerRequirement))
                .Select(i =>
                {
                    var drink = this._db.Drinks.FirstOrDefault(d => d.DrinkID == i.productId);
                    string note = i.customerRequirement?.Trim() ?? "";
                    return drink != null && !string.IsNullOrWhiteSpace(note) ? $"{drink.DrinkName}: {note}" : null;
                })
                .Where(s => !string.IsNullOrEmpty(s));
            string combinedFoodRequirement = string.Join(" | ", foodReqs);
            string combinedDrinkRequirement = string.Join(" | ", drinkReqs);


            if (guest != null && user == null)
            {
                deliveryInfor.CustomerAddress = guest["Address"];
                deliveryInfor.Phone = guest["Phone"];
                deliveryInfor.CustomerID = null;
                this._db.DeliveryInfors.InsertOnSubmit(deliveryInfor);
                this._db.SubmitChanges();
            }
            else if (user != null && guest == null)
            {
                deliveryInfor = this._db.DeliveryInfors.FirstOrDefault(d => d.CustomerID == user.CustomerID && d.InforID == inforId);
                if (deliveryInfor == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Delivery information not found.",
                        typeError = "deliveryInfoNotFound"
                    });
                }
            }

            var booking = new Booking()
            {
                BookingDate = DateTime.Now,
                DeliveryDate = DateTime.Today + deliveryTime,
                InforID = deliveryInfor.InforID,
                IsShip = false,
                IsPayment = false,
                PaymentMethod = paymentMethod,
                CustomerID = user?.CustomerID,
                OrderStatus = "Processing",
                CustomerRequirement = string.Join(" | ", new[] { combinedFoodRequirement, combinedDrinkRequirement }.Where(s => !string.IsNullOrWhiteSpace(s)))
            };
            this._db.Bookings.InsertOnSubmit(booking);
            this._db.SubmitChanges();

            var strSanPham = "";
            var thanhTien = decimal.Zero;
            var tongTien = decimal.Zero;

            foreach (var item in placeOrderItems)
            {
                string productName = "";
                if (item.itemType == "meals")
                {
                    var food = _db.Foods.FirstOrDefault(f => f.FoodID == item.productId);
                    productName = food?.FoodName ?? "(Unknown Food)";
                }
                else if (item.itemType == "drinks")
                {
                    var drink = _db.Drinks.FirstOrDefault(d => d.DrinkID == item.productId);
                    productName = drink?.DrinkName ?? "(Unknown Drink)";
                }

                strSanPham += "<tr>";
                strSanPham += "<td>" + productName + "</td>";
                strSanPham += "<td>" + item.itemQuantity + "</td>";
                strSanPham += "<td>" + item.productPrice + "</td>";
                strSanPham += "</tr>";
                thanhTien += (decimal)item.itemQuantity * item.productPrice;

                var isFood = item.itemType == "meals";
                bool productExists = isFood
                    ? this._db.Foods.Any(f => f.FoodID == item.productId)
                    : this._db.Drinks.Any(d => d.DrinkID == item.productId);
                if (!productExists)
                    continue;

                this._db.BookingDetails.InsertOnSubmit(new BookingDetail
                {
                    BookingID = booking.BookingID,
                    ProductID = item.productId,
                    ItemType = item.itemType,
                    Quantity = item.itemQuantity,
                    Price = (decimal)item.productPrice
                });
            }
            this._db.SubmitChanges();

            if (user != null && paymentMethod.Equals("PayLater"))
            {
                tongTien = thanhTien;
                string contentCustomer = System.IO.File.ReadAllText(Server.MapPath("~/Content/templates/send2.html"));
                contentCustomer = contentCustomer.Replace("{{MaDon}}", booking.BookingID.ToString());
                contentCustomer = contentCustomer.Replace("{{NgayDatHang}}", booking.DeliveryDate.ToString());
                contentCustomer = contentCustomer.Replace("{{TenThanhVien}}", user.CustomerName);
                contentCustomer = contentCustomer.Replace("{{SanPham}}", strSanPham);
                contentCustomer = contentCustomer.Replace("{{TenKhachHang}}", deliveryInfor.CustomerName);
                contentCustomer = contentCustomer.Replace("{{Phone}}", deliveryInfor.Phone);
                contentCustomer = contentCustomer.Replace("{{Email}}", user.Email);
                contentCustomer = contentCustomer.Replace("{{DiaChi}}", deliveryInfor.CustomerAddress);
                contentCustomer = contentCustomer.Replace("{{ThanhTien}}", thanhTien.ToString());
                contentCustomer = contentCustomer.Replace("{{TongTien}}", tongTien.ToString());
                contentCustomer = contentCustomer.Replace("{{YeuCauKhachHang}}", booking.CustomerRequirement);
                myProject.Common.Common.SendMail("Order Confirmation", "Order #" + booking.BookingID.ToString(), contentCustomer, user.Email);
            }

            if (paymentMethod == "VNPay")
            {
                return Json(new
                {
                    success = true,
                    redirectUrl = Url.Action("CreatePaymentBooking", "VNPay", new { bookingId = booking.BookingID })
                });
            }

            Session["Cart"] = lstCart?.Where(item => !item.isSelected).ToList();
            return Json(new { success = true, message = "Order placed successfully." });

        }

        public ActionResult ConfirmOrder()
        {
            return View();
        }

    }
}