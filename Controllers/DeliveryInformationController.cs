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
    public class DeliveryInformationController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();


        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult AddDeliveryInfor()
        {
            try
            {
                var name = Request.Form["CustomerName"].Trim();
                var phone = Request.Form["Phone"].Trim();
                var address = Request.Form["CustomerAddress"].Trim();
                var isSelect = Request.Form["IsSelect"] == "true";

                if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(phone) || string.IsNullOrWhiteSpace(address))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Please fill in all the required delivery information",
                        typeError = "emptyField"
                    });
                }

                var customer = Session["User"] as Customer;
                if (customer == null)
                {
                    return Json(new
                    {
                        success = false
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


                if (isSelect == true)
                {
                    var selectedInfos = this._db.DeliveryInfors.Where(x => x.CustomerID == customer.CustomerID && x.IsSelect == true);
                    foreach (var info in selectedInfos)
                    {
                        info.IsSelect = false;
                    }
                }
                var infor = new DeliveryInfor();
                infor.CustomerID = customer.CustomerID;
                infor.CustomerName = name.Trim();
                infor.Phone = phone.Trim();
                infor.CustomerAddress = address.Trim();
                infor.IsSelect = isSelect;
                infor.IsDisabled = false;
                this._db.DeliveryInfors.InsertOnSubmit(infor);
                this._db.SubmitChanges();

                return Json(new
                {

                    success = true,
                    message = "Add new delivery information successfully"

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

        [HttpPost]
        [ValidateAntiForgeryToken]
        public JsonResult UpdateDeliveryInfor()
        {

            var inforId = int.Parse(Request.Form["InforID"]);
            var name = Request.Form["CustomerName"].Trim();
            var phone = Request.Form["Phone"].Trim();
            var address = Request.Form["CustomerAddress"].Trim();
            var isSelect = Request.Form["IsSelect"] == "true";


            if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(phone) || string.IsNullOrWhiteSpace(address))
            {
                return Json(new
                {
                    success = false,
                    message = "Please fill in all the required delivery information.",
                    typeError = "emptyField"
                });
            }

            var customer = Session["User"] as Customer;
            if (customer == null)
            {
                return Json(new
                {
                    success = false,
                    message = "User session has expired. Please log in again.",
                    typeError = "sessionExpired"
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

            var infor = _db.DeliveryInfors.FirstOrDefault(i => i.InforID == inforId && i.CustomerID == customer.CustomerID);
            if (infor == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Delivery information not found.",
                    typeError = "notFound"
                });
            }

            if (infor.IsSelect == true && isSelect == false)
            {
                return Json(new
                {
                    success = false,
                    message = "To deselect this address, please set a different delivery address as your default first.",
                    typeError = "setDefaultError"
                });

            }

            infor.CustomerName = name.Trim();
            infor.Phone = phone.Trim();
            infor.CustomerAddress = address.Trim();

            if (isSelect == true)
            {
                var selectedInfos = this._db.DeliveryInfors.Where(x => x.CustomerID == customer.CustomerID && x.IsSelect == true);
                foreach (var info in selectedInfos)
                {
                    info.IsSelect = false;
                }
                infor.IsSelect = isSelect;
            }

            this._db.SubmitChanges();

            return Json(new
            {
                success = true,
                message = "Delivery information updated successfully."
            });
        }


        [HttpGet]
        public JsonResult GetDeliveryInforsData()
        {
            var customer = Session["User"] as Customer;
            if (customer == null)
            {
                return Json(new
                {
                    success = false,
                    message = "User session has expired. Please log in again.",
                    typeError = "sessionExpired"
                }, JsonRequestBehavior.AllowGet);
            }

            int customerId = customer.CustomerID;
            var deliveryInfor = this._db.DeliveryInfors.Where(i => i.CustomerID == customerId && i.IsDisabled != true).Select(i => new
            {
                id = i.InforID,
                name = i.CustomerName,
                phone = i.Phone,
                address = i.CustomerAddress,
                isSelect = i.IsSelect
            }).ToList();

            if (deliveryInfor.Count == 0)
            {
                return Json(new
                {
                    success = true,
                    isEmpty = true,
                    message = "No delivery information found."
                }, JsonRequestBehavior.AllowGet);
            }

            return Json(new
            {
                success = true,
                isEmpty = false,
                listOfDeliveryInfor = deliveryInfor
            }, JsonRequestBehavior.AllowGet);
        }


        [HttpGet]
        public JsonResult GetDeliveryInforData(int inforId)
        {
            var customer = Session["User"] as Customer;
            if (customer == null)
            {
                return Json(new
                {
                    success = false,
                    message = "User session has expired. Please log in again.",
                    typeError = "sessionExpired"
                }, JsonRequestBehavior.AllowGet);
            }

            var deliveryInfor = this._db.DeliveryInfors
            .FirstOrDefault(i => i.InforID == inforId && i.CustomerID == customer.CustomerID && i.IsDisabled == false);

            if (deliveryInfor == null)
            {
                return Json(new
                {
                    success = false,
                    message = "Delivery information not found."
                }, JsonRequestBehavior.AllowGet);
            }

            return Json(new
            {
                success = true,
                data = new
                {
                    id = deliveryInfor.InforID,
                    name = deliveryInfor.CustomerName,
                    phone = deliveryInfor.Phone,
                    address = deliveryInfor.CustomerAddress,
                    isSelect = deliveryInfor.IsSelect
                }
            }, JsonRequestBehavior.AllowGet);
        }


        //[HttpPost]
        //public JsonResult DeleteDeliveryInforById(int inforId)
        //{
        //    try
        //    {
        //        var customer = Session["User"] as Customer;
        //        if (customer == null)
        //        {
        //            return Json(new
        //            {
        //                success = false,
        //                message = "User session has expired. Please log in again."
        //            });
        //        }

        //        var deliveryInfor = this._db.DeliveryInfors
        //            .FirstOrDefault(d => d.CustomerID == customer.CustomerID && d.InforID == inforId && d.IsDisabled == false);

        //        if (deliveryInfor == null)
        //        {
        //            return Json(new
        //            {
        //                success = false,
        //                message = "Delivery information not found!"
        //            });
        //        }

        //        if (deliveryInfor.IsSelect == true)
        //        {
        //            return Json(new
        //            {
        //                success = false,
        //                message = "Can't delete default delivery information!"
        //            });
        //        }

        //        var booking = this._db.Bookings
        //            .FirstOrDefault(b => b.InforID == deliveryInfor.InforID && b.CustomerID == deliveryInfor.CustomerID);

        //        if (booking != null)
        //        {
        //            deliveryInfor.IsDisabled = true;
        //        }
        //        else
        //        {
        //            this._db.DeliveryInfors.DeleteOnSubmit(deliveryInfor);
        //        }
        //        this._db.SubmitChanges();
        //        return Json(new
        //        {
        //            success = true,
        //            message = "Delete delivery information successfully!",
        //            data = this._db.DeliveryInfors
        //                .Where(d => d.CustomerID == customer.CustomerID && d.IsDisabled == false)
        //                .Select(d => new
        //                {
        //                    d.InforID,
        //                    d.CustomerName,
        //                    d.Phone,
        //                    d.CustomerAddress,
        //                    d.IsSelect,
        //                    d.IsDisabled,
        //                    d.CustomerID
        //                }).ToList()
        //        });
        //    }
        //    catch(Exception ex)
        //    {
        //        return Json(new { success = false, message = "Server error: " + ex.Message });
        //    }
        //}

        [HttpPost]
        public JsonResult DeleteDeliveryInforById(int inforId, int? customerId = null)
        {
            try
            {
                Customer customer = null;

                // Ưu tiên sử dụng customerId nếu truyền vào (dùng cho Admin)
                if (customerId.HasValue)
                {
                    customer = this._db.Customers.FirstOrDefault(c => c.CustomerID == customerId.Value);
                    if (customer == null)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "Customer does not exist."
                        });
                    }
                }
                else
                {
                    customer = Session["User"] as Customer;
                    if (customer == null)
                    {
                        return Json(new
                        {
                            success = false,
                            message = "User session has expired. Please log in again."
                        });
                    }
                }

                var deliveryInfor = this._db.DeliveryInfors
                    .FirstOrDefault(d => d.CustomerID == customer.CustomerID && d.InforID == inforId && d.IsDisabled == false);

                if (deliveryInfor == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Delivery information not found!"
                    });
                }

                if (deliveryInfor.IsSelect == true)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Can't delete default delivery information!"
                    });
                }

                var booking = this._db.Bookings
                    .FirstOrDefault(b => b.InforID == deliveryInfor.InforID && b.CustomerID == deliveryInfor.CustomerID);

                if (booking != null)
                {
                    deliveryInfor.IsDisabled = true;
                }
                else
                {
                    this._db.DeliveryInfors.DeleteOnSubmit(deliveryInfor);
                }

                this._db.SubmitChanges();

                // Chỉ trả về data nếu là user thường
                return Json(new
                {
                    success = true,
                    message = "Delete delivery information successfully!",
                    data = this._db.DeliveryInfors
                            .Where(d => d.CustomerID == customer.CustomerID && d.IsDisabled == false)
                            .Select(d => new
                            {
                                d.InforID,
                                d.CustomerName,
                                d.Phone,
                                d.CustomerAddress,
                                d.IsSelect,
                                d.IsDisabled,
                                d.CustomerID
                            }).ToList()
                });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = "Server error: " + ex.Message });
            }
        }


        [HttpPost]
        public JsonResult SetDeliveryInforAsDefault(int inforId)
        {
            try
            {
                var customer = Session["User"] as Customer;
                if (customer == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "User session has expired. Please log in again."
                    });
                }

                var deliveryInfor = this._db.DeliveryInfors
                    .FirstOrDefault(d => d.CustomerID == customer.CustomerID && d.InforID == inforId && d.IsDisabled == false);

                if (deliveryInfor == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Delivery information not found!"
                    });
                }

                if (deliveryInfor.IsSelect == true)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Can't set default for default delivery information!"
                    });
                }

                var deliveryInfors = this._db.DeliveryInfors
                    .Where(d => d.CustomerID == customer.CustomerID && d.IsDisabled == false);

                foreach (var d in deliveryInfors)
                {
                    d.IsSelect = (d.InforID == inforId);
                }

                this._db.SubmitChanges();

                return Json(new
                {
                    success = true,
                    message = "Set default successfully"
                });
            }
            catch(Exception ex)
            {
                return Json(new { success = false, message = "Server error: " + ex.Message });
            }
        }

    }
}