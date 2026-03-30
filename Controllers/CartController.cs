using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Microsoft.Ajax.Utilities;
using myProject.Models;

namespace myProject.Controllers
{
    public class CartController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();
        // GET: Cart
        private List<Cart> GetCart()
        {
            List<Cart> lstCart = Session["Cart"] as List<Cart>;
            if(lstCart == null)
            {
                lstCart = new List<Cart>();
                Session["Cart"] = lstCart;
            }
            return lstCart;
        }

        private void SaveCart(List<Cart> lstCart)
        {
            Session["Cart"] = lstCart;
        }

        public int CountDistinctItem(List<Cart> lstCart)
        {
            if (lstCart == null)
                return 0;

            int distinctMeals = lstCart
                .Where(i => i.itemType.Equals("meals"))
                .Select(i => i.productId)
                .Distinct()
                .Count();

            int distinctDrinks = lstCart
                .Where(i => i.itemType.Equals("drinks"))
                .Select(i => i.productId)
                .Distinct()
                .Count();
            return distinctMeals + distinctDrinks;
        }

        public int CountSelectedItems(List<Cart> lstCart)
        {
            if (lstCart == null)
                return 0;

            int selectedMeals = lstCart.Where(i => i.itemType == "meals" && i.isSelected).Count();
            int selectedDrinks = lstCart.Where(i => i.itemType == "drinks" && i.isSelected).Count();

            return selectedMeals + selectedDrinks;
        }

        public decimal TotalPriceSelectedItems(List<Cart> lstCart)
        {
            return lstCart
                .Where(i => i.isSelected)
                .Sum(i => i.itemQuantity * i.productPrice);
        }

        private bool IsUserLoggin()
        {
            return (Session["User"] != null || Session["Guest"] != null);
        }

        [HttpPost]
        public JsonResult AddCart(int id, string itemType)
        {
            List<Cart> lstCart = GetCart();

            Cart product = lstCart.Find(n => n.productId == id && n.itemType.ToLower().Equals(itemType.ToLower()));

            if(product != null)
            {
                product.itemQuantity++;
            }
            else
            {
                product = new Cart(id, itemType, this._db);
                lstCart.Add(product);
            }

            SaveCart(lstCart);

            return Json(new
            {
                success = true,
                message = product.productName + " has been added to your cart!",
                distinctItem = CountDistinctItem(lstCart)
            });
        }

        [HttpPost]
        public JsonResult DeleteItem(int id, string itemType)
        {
            List<Cart> lstCart = GetCart();
            Cart product = lstCart.FirstOrDefault(n => n.productId == id && n.itemType.ToLower().Equals(itemType.ToLower()));
            if(product != null)
            {
                lstCart.RemoveAll(n => n.productId == product.productId);

                SaveCart(lstCart);

                return Json(new
                {
                    success = true,
                    message = product.productName + "is deleted from your cart!",
                    items = lstCart,
                    distinctItem = CountDistinctItem(lstCart)
                });
            }
            return Json(new
            {
                success = false
            });
        }

        [HttpPost]
        public JsonResult ToggleSelectSingleItem(int id, string itemType, bool selected)
        {
            List<Cart> lstCart = GetCart();
            Cart product = lstCart.FirstOrDefault(n => n.productId == id && n.itemType.ToLower().Equals(itemType.ToLower()));
            if(product != null)
            {
                product.isSelected = selected;
                SaveCart(lstCart);
                return Json(new { success = true });
            }
            return Json(new { sucess = false });
        }

        [HttpPost]
        public JsonResult ToggleSelectAllItems(bool selected)
        {
            List<Cart> lstCart = GetCart();
            if(lstCart != null)
            {
                foreach (var item in lstCart)
                {
                    item.isSelected = selected;
                }
                SaveCart(lstCart);
                return Json(new { success = true });
            }
            return Json(new { success = false });
        }

        [HttpPost]
        public JsonResult DeleteSelectedItems()
        {
            List<Cart> lstCart = GetCart();

            int deletedCount = lstCart.RemoveAll(i => i.isSelected == true);

            SaveCart(lstCart);

            if(deletedCount > 0)
            {
                return Json(new
                {
                    items = lstCart,
                    success = true,
                    message = $"Are you sure to delete {deletedCount} items?"
                });
            }
            else
            {
                return Json(new
                {
                    success = false,
                    message = "Please choose the product!"
                });
            }

        }


        [HttpPost]
        public JsonResult UpdateQuantity(int id, string itemType, int itemQuantity)
        {
            List<Cart> lstCart = GetCart();

            if(lstCart == null || lstCart.Count() == 0)
            {
                return Json(new { success = false });
            }


            var item = lstCart.FirstOrDefault( i => i.productId == id && i.itemType.ToLower().Equals(itemType.ToLower()));


            if(item == null)
            {
                return Json(new { success = false });
            }

            item.itemQuantity = itemQuantity;

            SaveCart(lstCart);

            return Json(new
            {
                success = true,
                quantity = item.itemQuantity,
                totalPrice = item.TotalPrice
            });

        }


        // Create View for Cart 
        [HttpGet]
        public ActionResult Cart()
        {
            if(!this.IsUserLoggin())
            {
                return RedirectToAction("Login", "User");
            }
            return View();
        }


        [HttpGet]
        public JsonResult GetCartData()
        {

            List<Cart> lstCart = GetCart();

            if(lstCart == null || lstCart.Count() == 0)
            {
                return Json(new
                {
                    isCartEmpty = true,
                    message = "Your cart is empty! Let go to menu now"
                }, JsonRequestBehavior.AllowGet);
            }

            var products = lstCart.Select(x => new
            {
                x.productId,
                x.productCover,
                x.productName,
                x.productPrice,
                x.TotalPrice,
                x.isSelected,
                x.productType,
                x.itemType,
                x.productCategoy,
                x.itemQuantity
            });

            return Json(new 
            { 
                isCartEmpty = false,
                items = products
            }, JsonRequestBehavior.AllowGet);

        }


        // Craete preview after placing order
        [HttpGet]
        public JsonResult GetSelectedCartItemData()
        {
            List<Cart> lstCart = GetCart();
            if(lstCart == null || lstCart.Count() == 0)
            {
                return Json(new
                {
                    isCartEmpty = true,
                }, JsonRequestBehavior.AllowGet);
            }

            int totalItems = this.CountDistinctItem(lstCart);
            int totalSelectedItems = this.CountSelectedItems(lstCart);
            decimal totalPriceSelectedItems = this.TotalPriceSelectedItems(lstCart);

            return Json(new
            {
                isCartEmpty = false,
                Items = totalItems,
                selectedItems = totalSelectedItems,
                totalPrice = totalPriceSelectedItems
            }, JsonRequestBehavior.AllowGet);

        }


        [HttpPost]
        public JsonResult BuyAgain(CustomerBooking booking)
        {

            try
            {

                if (!IsUserLoggin())
                {
                    return Json(new
                    {
                        success = false,
                        message = "Your session has expired",
                        typeError = "expiredSessionError",
                        redirectUrl = Url.Action("Login", "User")
                    });
                }

                var cus = Session["User"] as Customer;
                var dbBooking = this._db.Bookings.FirstOrDefault(b => b.BookingID == booking.BookingId && b.CustomerID == cus.CustomerID);
                if (dbBooking == null)
                {
                    return Json(new
                    {
                        success = false,
                        message = "Booking not Found!",
                        typeError = "bookingError"
                    });
                }

                var lstCart = GetCart();
                var products = booking.Products;
                if (products == null || !products.Any())
                {
                    return Json(new
                    {
                        success = false,
                        message = "No products found in this booking.",
                        typeError = "noProducts"
                    });
                }

                bool cartItemsExisted = lstCart.Any();
                bool hasSelectedItemInCart = lstCart.Any(item => item.isSelected == true);
                if(cartItemsExisted && hasSelectedItemInCart)
                {
                    lstCart.ForEach(item =>
                    {
                        if (item.isSelected == true) item.isSelected = false;
                    });
                }
                products.ForEach(p =>
                {
                    var alreadyInCart = lstCart.FirstOrDefault(c => c.productId == p.ProductId && c.itemType == p.ItemType);
                    var cartItem = new Cart(p.ProductId, p.ItemType, this._db, true);
                    if (alreadyInCart == null)
                    {
                        lstCart.Add(cartItem);
                    } 
                    else
                    {
                        alreadyInCart.isSelected = true;
                    }
                });
                SaveCart(lstCart);

                return Json(new
                {
                    success = true,
                    redirectUrl = Url.Action("PlaceOrder", "PlaceOrder")
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message,
                    typeError = "internalServerError"
                });
            }

        }

    }
}