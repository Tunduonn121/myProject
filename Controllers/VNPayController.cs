using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class VNPayController : Controller
    {
        private const string TerminalCode = "75MHH0WL"; 
        private const string HashSecret = "ZYA9BL0Y65DSLR8D2IML6H9V4SAR13CC"; 
        private const string PaymentUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

        [HttpGet]
        public ActionResult CreatePaymentBooking(int bookingId)
        {
            using (var db = new dbBFoodDataContext()) 
            {
                var order = db.Bookings.SingleOrDefault(o => o.BookingID == bookingId);
                if (order == null)
                {
                    return Content("Không tìm thấy đơn hàng");
                }

                var orderDetails = db.BookingDetails.Where(od => od.BookingID == bookingId).ToList();
                long totalAmount = (long)orderDetails.Sum(od => od.Price * od.Quantity);
                var localDate = DateTime.Now;

                var vnpayModel = new VNPayModel
                {
                    Version = "2.1.0",
                    TmnCode = TerminalCode,
                    CreateDate = localDate.ToString("yyyyMMddHHmmss"),
                    Amount = totalAmount * 100, 
                    CurrCode = "VND",
                    TxnRef = bookingId.ToString(),
                    OrderInfo = $"Thanh toán đơn hàng bàn #{bookingId}",
                    OrderType = "billpayment",
                    ReturnUrl = "https://localhost:44303/VNPay/PaymentReturnBooking" 
                };

                var paymentUrl = CreatePaymentUrl(vnpayModel);
                return Redirect(paymentUrl);
            }
        }

        [HttpGet]
        public ActionResult PaymentReturnBooking(string vnp_TxnRef, string vnp_ResponseCode)
        {
            using (var db = new dbBFoodDataContext())
            {
                if (string.IsNullOrEmpty(vnp_TxnRef) || !int.TryParse(vnp_TxnRef, out int bookingId))
                {
                    return Content("Lỗi: Mã đơn hàng không hợp lệ!");
                }

                var order = db.Bookings.SingleOrDefault(o => o.BookingID == bookingId);
                if (order == null)
                {
                    return Content("Không tìm thấy đơn hàng.");
                }

                if (vnp_ResponseCode == "00") 
                {
                    order.IsPayment = true;
                    db.SubmitChanges();
                    var customer = db.Customers.SingleOrDefault(c => c.CustomerID == order.CustomerID);
                    if (customer != null)
                    {
                        var deliveryInfor = db.DeliveryInfors.FirstOrDefault(i => i.InforID == order.InforID && i.CustomerID == customer.CustomerID);
                        var orderDetails = db.BookingDetails.Where(od => od.BookingID == order.BookingID).ToList();
                        string strSanPham = "";
                        decimal thanhTien = 0;
                        foreach (var item in orderDetails)
                        {

                            string productName = "";
                            if(item.ItemType == "meals")
                            {
                                var food = db.Foods.FirstOrDefault(f => f.FoodID == item.ProductID);
                                productName = food?.FoodName ?? "(Unknown)";
                            }
                            else if(item.ItemType == "drinks")
                            {
                                var drink = db.Drinks.FirstOrDefault(d => d.DrinkID == item.ProductID);
                                productName = drink?.DrinkName ?? "(Unknown)";
                            }

                            strSanPham += "<tr>";
                            strSanPham += "<td>" + productName + "</td>";
                            strSanPham += "<td>" + item.Quantity + "</td>";
                            strSanPham += "<td>" + item.Price + "</td>";
                            strSanPham += "</tr>";
                            thanhTien += item.Price.GetValueOrDefault() * item.Quantity.GetValueOrDefault();
                        }

                        
                        string contentCustomer = System.IO.File.ReadAllText(Server.MapPath("~/Content/templates/send2.html"));
                        contentCustomer = contentCustomer.Replace("{{MaDon}}", order.BookingID.ToString());
                        contentCustomer = contentCustomer.Replace("{{NgayDatHang}}", order.BookingDate.ToString());
                        contentCustomer = contentCustomer.Replace("{{TenThanhVien}}", customer.CustomerName);
                        contentCustomer = contentCustomer.Replace("{{SanPham}}", strSanPham);
                        contentCustomer = contentCustomer.Replace("{{TenKhachHang}}", deliveryInfor.CustomerName);
                        contentCustomer = contentCustomer.Replace("{{Phone}}", deliveryInfor.Phone);
                        contentCustomer = contentCustomer.Replace("{{Email}}", customer.Email);
                        contentCustomer = contentCustomer.Replace("{{DiaChi}}", deliveryInfor.CustomerAddress);
                        contentCustomer = contentCustomer.Replace("{{TongTien}}", thanhTien.ToString());
                        contentCustomer = contentCustomer.Replace("{{YeuCauKhachHang}}", order.CustomerRequirement);
                        myProject.Common.Common.SendMail("Order Confirmation", "Order #" + order.BookingID.ToString(), contentCustomer, customer.Email);
                    }
                    var lstCart = Session["Cart"] as List<Cart>;
                    Session["Cart"] = lstCart?.Where(item => !item.isSelected).ToList();
                    TempData["Message"] = "Thanh toán thành công! Đơn hàng của bạn đã được xác nhận.";
                }
                else
                {
                    TempData["ErrorMessage"] = "Thanh toán không thành công. Vui lòng thử lại!";
                }

                return RedirectToAction("ConfirmOrder", "PlaceOrder");
            }
        }

        public ActionResult PaymentResult()
        {
            if (TempData["Message"] == null)
            {
                return RedirectToAction("Index", "Restaurant");
            }
            return View();
        }

        private string CreatePaymentUrl(VNPayModel model)
        {
            var fields = new Dictionary<string, string>
            {
                { "vnp_Version", model.Version },
                { "vnp_Command", "pay" },
                { "vnp_TmnCode", model.TmnCode },
                { "vnp_Amount", model.Amount.ToString() },
                { "vnp_CreateDate", model.CreateDate },
                { "vnp_CurrCode", model.CurrCode },
                { "vnp_IpAddr", GetIpAddress() },
                { "vnp_Locale", "vn" },
                { "vnp_OrderInfo", model.OrderInfo },
                { "vnp_OrderType", model.OrderType },
                { "vnp_ReturnUrl", model.ReturnUrl },
                { "vnp_TxnRef", model.TxnRef }
            };

            var sortedFields = SortDictionary(fields);
            var signData = BuildQueryString(sortedFields);
            var vnpSecureHash = ComputeHash(signData);

            sortedFields.Add("vnp_SecureHash", vnpSecureHash);
            return PaymentUrl + "?" + BuildQueryString(sortedFields);
        }

        private string GetIpAddress()
        {
            return System.Web.HttpContext.Current?.Request.ServerVariables["REMOTE_ADDR"] ?? "127.0.0.1";
        }

        private Dictionary<string, string> SortDictionary(Dictionary<string, string> dict)
        {
            return dict.OrderBy(x => x.Key).ToDictionary(x => x.Key, x => x.Value);
        }

        private string BuildQueryString(Dictionary<string, string> fields)
        {
            return string.Join("&", fields.Select(f => WebUtility.UrlEncode(f.Key) + "=" + WebUtility.UrlEncode(f.Value)));
        }

        private string ComputeHash(string signData)
        {
            using (var hmacSha512 = new HMACSHA512(Encoding.UTF8.GetBytes(HashSecret)))
            {
                var hashBytes = hmacSha512.ComputeHash(Encoding.UTF8.GetBytes(signData));
                return BitConverter.ToString(hashBytes).Replace("-", "").ToUpper();
            }
        }
    }
}