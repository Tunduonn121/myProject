using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class FavoriteController : Controller
    {

        private dbBFoodDataContext _db = new dbBFoodDataContext();

        private bool isUserLoggedIn()
        {
            return Session["User"] != null;
        }

        private List<FavoriteItem> GetFavoriteItems()
        {
            var favoriteItems = Session["Favorite"] as List<FavoriteItem>;
            if(favoriteItems == null)
            {
                favoriteItems = new List<FavoriteItem>();
                Session["Favorite"] = favoriteItems;
            }
            return favoriteItems;
        }

        private void SaveFavoriteItems(List<FavoriteItem> favoriteItems)
        {
            Session["Favorite"] = favoriteItems;
        }

        public ActionResult Favorite()
        {
            if(!isUserLoggedIn())
            {
                return RedirectToAction("Login", "User");
            }
            return View();
        }

        [HttpPost]
        public JsonResult ToggleAddToFavorite(int id, string itemType)
        {
            if(!isUserLoggedIn())
            {
                return Json(new
                {
                    success = false,
                    message = "You need to login to access to your favorite",
                    typeError = "loginError"
                });
            }

            var favoriteItems = GetFavoriteItems();
            if (!favoriteItems.Any(item => item.productId == id && item.itemType.Equals(itemType)))
            {
                var newItem = new FavoriteItem(id, itemType, this._db);

                if(string.IsNullOrEmpty(newItem.productName))
                {
                    return Json(new
                    {
                        success = false,
                        message = "Item not found",
                        typeError = "notFoundError"
                    });
                }

                favoriteItems.Add(newItem);
                SaveFavoriteItems(favoriteItems);
                return Json(new
                {
                    success = true,
                    message = "Added your favorite list successfully"
                });
            }
            else
            {
                favoriteItems.RemoveAll(item => item.productId == id && item.itemType.Equals(itemType));
                SaveFavoriteItems(favoriteItems);
                return Json(new
                {
                    success = true,
                    message = "Remove this item from your favorite list"
                });
            }
        }

        [HttpPost]
        public JsonResult RemoveFromFavorite(int id, string itemType)
        {
            if(!isUserLoggedIn())
            {
                return Json(new
                {
                    success = false,
                    message = "You need to login!",
                    typeError = "loginError"
                });
            }

            var favoriteItems = GetFavoriteItems();
            favoriteItems.RemoveAll(item => item.productId == id && item.itemType.Equals(itemType));
            SaveFavoriteItems(favoriteItems);
            return Json(new
            {
                success = true,
                message = "Remove successfully!"
            });
        }

        [HttpPost]
        public JsonResult RemoveAll()
        {
            if(!isUserLoggedIn())
            {
                return Json(new
                {
                    success = false,
                    message = "You need to login!",
                    typeError = "loginError"
                });
            }

            SaveFavoriteItems(new List<FavoriteItem>());
            return Json(new { success = true, message = "All favorites have been removed!" });
        }

        [HttpPost]
        public JsonResult AddAllToCart()
        {
            if(!isUserLoggedIn())
            {
                return Json(new
                {
                    success = false,
                    message = "You need to login!",
                    typeError = "loginError"
                });
            }

            var lstCart = Session["Cart"] as List<Cart> ?? new List<Cart>();
            var favoriteItems = GetFavoriteItems();

            if(favoriteItems == null || !favoriteItems.Any())
            {
                return Json(new
                {
                    success = false,
                    message = "No favorite items to add",
                    typeError = "listEmpty"
                });
            }
            int totalAdded = 0;
            foreach(var item in favoriteItems)
            {
                var product = lstCart.FirstOrDefault(p => p.productId == item.productId && p.itemType.Equals(item.itemType));
                if(product == null)
                {
                    lstCart.Add(new Cart(item.productId, item.itemType, this._db));
                } 
                else
                {
                    product.itemQuantity++;
                }
                totalAdded++;
            }
            Session["Cart"] = lstCart;
            return Json(new
            {
                success = true,
                message = $"{totalAdded} item(s) added to cart successfully"
            });
        }

        [HttpPost]
        public JsonResult FromCartToFavorite()
        {
            if (!isUserLoggedIn())
            {
                return Json(new
                {
                    success = false,
                    message = "You need to login!",
                    typeError = "loginError"
                }, JsonRequestBehavior.AllowGet);
            }

            var lstCart = Session["Cart"] as List<Cart> ?? new List<Cart>();
            if (!lstCart.Any())
            {
                return Json(new
                {
                    success = false,
                    message = "Your cart is empty now!",
                    typeError = "emptyList"
                });
            }

            var selectedLstCart = lstCart.Where(item => item.isSelected == true).ToList();
            if (!selectedLstCart.Any())
            {
                return Json(new
                {
                    success = false,
                    message = "Please choose the product!",
                    typeError = "emptySelectedCartItems"
                });
            }

            var favoriteItems = GetFavoriteItems();
            foreach(var item in selectedLstCart)
            {
                var exists = favoriteItems.Any(p =>
                    p.productId == item.productId &&
                    p.itemType.Equals(item.itemType, StringComparison.OrdinalIgnoreCase));

                if (!exists)
                {
                    favoriteItems.Add(new FavoriteItem(item.productId, item.itemType, this._db));
                }
            }
            SaveFavoriteItems(favoriteItems);

            return Json(new
            {
                success = true,
                message = "Add to your favorite list successfully"
            });
        }

        [HttpGet]
        public JsonResult GetFavoriteItemData()
        {
            if (!isUserLoggedIn())
            {
                return Json(new
                {
                    success = false,
                    message = "You need to login!",
                    typeError = "loginError"
                }, JsonRequestBehavior.AllowGet);
            }

            var favoriteItems = GetFavoriteItems();

            if (favoriteItems == null || !favoriteItems.Any())
            {
                return Json(new
                {
                    success = false,
                    message = "You have no favorite items.",
                    typeError = "listEmpty"
                }, JsonRequestBehavior.AllowGet);
            }

            return Json(new
            {
                success = true,
                Items = favoriteItems,
                count = favoriteItems.Count
            }, JsonRequestBehavior.AllowGet);
        }
    }
}