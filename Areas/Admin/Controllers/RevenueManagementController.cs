using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Areas.Admin.Controllers
{
    public class RevenueManagementController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        [HttpGet]
        public JsonResult GetMonthlyRevenue()
        {
            try
            {
                // Lấy bookingRevenue từ giao hàng
                var bookingRaw = (from b in _db.Bookings
                                  join bd in _db.BookingDetails on b.BookingID equals bd.BookingID
                                  where b.IsPayment == true && b.DeliveryDate.HasValue
                                  select new
                                  {
                                      Date = b.DeliveryDate.Value,
                                      Revenue = (decimal)(bd.Price * bd.Quantity),
                                      Type = "Delivery"
                                  }).ToList();

                var bookingRevenue = bookingRaw
                    .GroupBy(x => x.Date.ToString("yyyy-MM"))
                    .Select(g => new
                    {
                        Month = g.Key,
                        Revenue = g.Sum(x => x.Revenue),
                        Type = "Delivery"
                    }).ToList();

                // Lấy tableRevenue từ đặt bàn
                var tableRaw = (from bt in _db.BookingTables
                                join btmd in _db.BookingTableMenuDetails on bt.BookingTableID equals btmd.BookingTableID
                                where bt.IsPayment == true
                                select new
                                {
                                    Date = bt.BookingDate,
                                    Revenue = (decimal)(btmd.UnitPrice * btmd.Quantity),
                                    Type = "Table"
                                }).ToList();

                var tableRevenue = tableRaw
                    .GroupBy(x => x.Date.ToString("yyyy-MM"))
                    .Select(g => new
                    {
                        Month = g.Key,
                        Revenue = g.Sum(x => x.Revenue),
                        Type = "Table"
                    }).ToList();

                // Tổng hợp
                var totalRevenue = bookingRevenue
                    .Concat(tableRevenue)
                    .GroupBy(x => x.Month)
                    .Select(g => new
                    {
                        Month = g.Key,
                        DeliveryRevenue = g.Where(x => x.Type == "Delivery").Sum(x => x.Revenue),
                        TableRevenue = g.Where(x => x.Type == "Table").Sum(x => x.Revenue),
                        TotalRevenue = g.Sum(x => x.Revenue)
                    }).OrderBy(x => x.Month)
                    .ToList();

                return Json(new
                {
                    success = true,
                    data = totalRevenue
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

        public ActionResult RevenueChar()
        {
            return View();
        }
    }
}