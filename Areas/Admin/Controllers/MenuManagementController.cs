using System;
using System.Collections.Generic;
using System.Data.Linq;
using System.IO;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Areas.Admin.Controllers
{
    public class MenuManagementController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        private bool IsAdminLogin()
        {
            return Session["Admin"] != null;
        }

        [HttpGet]
        public ActionResult MenuFoods()
        {
            if(!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var menuFoods = from foods in this._db.Foods select foods;
            return View(menuFoods);
        }

        [HttpGet]
        public ActionResult AddFood()
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }
            return View();
        }

        [HttpPost]
        public ActionResult AddFood(FormCollection form, HttpPostedFileBase ImageUpload)
        {
            
            string foodName = form["FoodName"]?.Trim();
            string ingredients = form["Ingredients"]?.Trim();
            string periodMeal = form["PeriodMeal"]?.Trim();
            string category = form["Category"]?.Trim();
            string priceString = form["Price"]?.Trim();

            
            if (string.IsNullOrEmpty(foodName) || string.IsNullOrEmpty(ingredients) ||
                string.IsNullOrEmpty(periodMeal) || string.IsNullOrEmpty(category) ||
                string.IsNullOrEmpty(priceString))
            {
                TempData["Error"] = "Please fill in all required fields.";
                return RedirectToAction("AddFood");
            }

            
            decimal price;
            if (!decimal.TryParse(priceString, out price) || price <= 0)
            {
                TempData["Error"] = "Invalid price format.";
                return RedirectToAction("AddFood");
            }

            
            if (ImageUpload == null || ImageUpload.ContentLength == 0)
            {
                TempData["Error"] = "Please upload an image file.";
                return RedirectToAction("AddFood");
            }

            string extension = Path.GetExtension(ImageUpload.FileName).ToLower();
            if (extension != ".jpg" && extension != ".jpeg" && extension != ".png")
            {
                TempData["Error"] = "Only .jpg, .jpeg and .png files are allowed.";
                return RedirectToAction("AddFood");
            }

            
            string uniqueFileName = Path.GetFileNameWithoutExtension(ImageUpload.FileName)
                                    + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff")
                                    + extension;

            string relativePath = "/Content/images/imagesOfMenuSection/foods/" + uniqueFileName;
            string serverPath = Server.MapPath(relativePath);
            ImageUpload.SaveAs(serverPath);

            
            var food = new Food
            {
                FoodName = foodName,
                Ingredients = ingredients,
                FoodCover = relativePath,
                Price = price,
                PeriodMeal = periodMeal,
                Category = category
            };
            _db.Foods.InsertOnSubmit(food);
            _db.SubmitChanges();

            TempData["Success"] = "New food item has been added successfully!";
            return RedirectToAction("MenuFoods", "MenuManagement");
        }


        [HttpGet]
        public ActionResult EditFood(int id)
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var food = _db.Foods.FirstOrDefault(f => f.FoodID == id);
            if (food == null)
            {
                TempData["Error"] = "The food item does not exist or has been removed.";
                return RedirectToAction("MenuFoods", "MenuManagement");
            }

            return View(food);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult EditFood(int id, FormCollection form, HttpPostedFileBase ImageUpload)
        {
            var food = _db.Foods.FirstOrDefault(f => f.FoodID == id);
            if (food == null)
            {
                TempData["Error"] = "The food item does not exist.";
                return RedirectToAction("MenuFoods", "MenuManagement");
            }

            
            string foodName = form["FoodName"]?.Trim();
            string ingredients = form["Ingredients"]?.Trim();
            string periodMeal = form["PeriodMeal"]?.Trim();
            string category = form["Category"]?.Trim();
            string priceString = form["Price"]?.Trim();

            
            if (string.IsNullOrEmpty(foodName) || string.IsNullOrEmpty(ingredients) ||
                string.IsNullOrEmpty(periodMeal) || string.IsNullOrEmpty(category) ||
                string.IsNullOrEmpty(priceString))
            {
                TempData["Error"] = "Please fill in all required fields.";
                return RedirectToAction("EditFood", new { id = id });
            }

           
            decimal price;
            if (!decimal.TryParse(priceString, out price) || price <= 0)
            {
                TempData["Error"] = "Invalid price format.";
                return RedirectToAction("EditFood", new { id = id });
            }

            
            if (ImageUpload != null && ImageUpload.ContentLength > 0)
            {
                string extension = Path.GetExtension(ImageUpload.FileName).ToLower();
                if (extension != ".jpg" && extension != ".jpeg" && extension != ".png")
                {
                    TempData["Error"] = "Only .jpg, .jpeg and .png files are allowed.";
                    return RedirectToAction("EditFood", new { id = id });
                }

                string uniqueFileName = Path.GetFileNameWithoutExtension(ImageUpload.FileName)
                                        + "_" + DateTime.Now.ToString("yyyyMMddHHmmssfff")
                                        + extension;

                string relativePath = "/Content/images/imagesOfMenuSection/foods/" + uniqueFileName;
                string serverPath = Server.MapPath(relativePath);
                ImageUpload.SaveAs(serverPath);

                // Optional: Delete old image file if needed
                // string oldImagePath = Server.MapPath(food.FoodCover);
                // if (System.IO.File.Exists(oldImagePath)) System.IO.File.Delete(oldImagePath);

                food.FoodCover = relativePath;
            }

            // Update food info
            food.FoodName = foodName;
            food.Ingredients = ingredients;
            food.Price = price;
            food.PeriodMeal = periodMeal;
            food.Category = category;

            _db.SubmitChanges();

            TempData["Success"] = "Food item has been updated successfully!";
            return RedirectToAction("MenuFoods", "MenuManagement");
        }

        [HttpGet]
        public ActionResult DeleteFood(int id)
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var food = _db.Foods.FirstOrDefault(f => f.FoodID == id);
            if (food == null)
            {
                TempData["Error"] = "The food item does not exist or has been removed.";
                return RedirectToAction("MenuFoods", "MenuManagement");
            }

            return View(food);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult DeleteFood(FormCollection form)
        {
            try
            {
                // Lấy giá trị từ form
                int foodId = int.Parse(form["FoodID"]);

                var food = _db.Foods.SingleOrDefault(f => f.FoodID == foodId);
                if (food == null)
                {
                    TempData["Error"] = "The food item does not exist or has already been deleted.";
                    return RedirectToAction("MenuFoods");
                }

                // Soft delete
                food.IsDisable = true;
                _db.SubmitChanges();

                TempData["Success"] = "The food item was successfully deleted.";
                return RedirectToAction("MenuFoods");
            }
            catch (Exception ex)
            {
                TempData["Error"] = "An error occurred while deleting the food item: " + ex.Message;
                return RedirectToAction("MenuFoods");
            }
        }

        public ActionResult EnableFood(int id)
        {
            var food = _db.Foods.SingleOrDefault(f => f.FoodID == id);
            if (food == null)
            {
                TempData["Error"] = "Food item not found.";
                return RedirectToAction("MenuFoods");
            }

            food.IsDisable = false;
            _db.SubmitChanges();

            TempData["Success"] = "The food item is now available for sale again.";
            return RedirectToAction("MenuFoods");
        }

        [HttpGet]
        public ActionResult MenuDrinks()
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var menuDrinks = from drinks in this._db.Drinks select drinks;
            return View(menuDrinks);
        }

        [HttpGet]
        public ActionResult AddDrink()
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }
            return View();
        }

        [HttpPost]
        public ActionResult AddDrink(HttpPostedFileBase ImageUpload, FormCollection form)
        {
            try
            {
                string drinkName = form["DrinkName"];
                string drinkType = form["DrinkType"];
                string category = form["Category"];
                string ingredients = form["Ingredients"];
                string priceString = form["Price"];

                if (string.IsNullOrWhiteSpace(drinkName) ||
                    string.IsNullOrWhiteSpace(drinkType) ||
                    string.IsNullOrWhiteSpace(category) ||
                    string.IsNullOrWhiteSpace(priceString))
                {
                    TempData["Error"] = "Please fill in all required fields.";
                    return RedirectToAction("AddDrink");
                }

                if (!decimal.TryParse(priceString, out decimal price) || price <= 0)
                {
                    TempData["Error"] = "Price must be a valid positive number.";
                    return RedirectToAction("AddDrink");
                }

                if (ImageUpload == null || ImageUpload.ContentLength == 0)
                {
                    TempData["Error"] = "Image is required.";
                    return RedirectToAction("AddDrink");
                }

                // Generate unique file name
                string extension = Path.GetExtension(ImageUpload.FileName);
                string uniqueFileName = $"drink_{Guid.NewGuid():N}{extension}";
                string saveDirectory = Server.MapPath("~/Content/images/imagesOfMenuSection/drinks/");
                string fullPath = Path.Combine(saveDirectory, uniqueFileName);

                if (!Directory.Exists(saveDirectory))
                    Directory.CreateDirectory(saveDirectory);

                ImageUpload.SaveAs(fullPath);

                // Save to DB
                Drink newDrink = new Drink
                {
                    DrinkName = drinkName,
                    DrinkType = drinkType,
                    Category = category,
                    Ingredients = category == "cocktail" ? ingredients : null,
                    Price = price,
                    DrinkCover = $"/Content/images/imagesOfMenuSection/drinks/{uniqueFileName}",
                    IsDisable = false
                };

                _db.Drinks.InsertOnSubmit(newDrink);
                _db.SubmitChanges();

                TempData["Success"] = "Drink added successfully!";
                return RedirectToAction("MenuDrinks");
            }
            catch (Exception ex)
            {
                TempData["Error"] = "Unexpected error: " + ex.Message;
                return RedirectToAction("AddDrink");
            }
        }

        [HttpGet]
        public ActionResult EditDrink(int id)
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var drink = _db.Drinks.FirstOrDefault(d => d.DrinkID == id);
            if (drink == null)
            {
                TempData["Error"] = "The food item does not exist or has been removed.";
                return RedirectToAction("MenuFoods", "MenuManagement");
            }

            return View(drink);
        }

        [HttpPost]
        public ActionResult EditDrink(HttpPostedFileBase ImageUpload, FormCollection form)
        {
            try
            {
                int drinkId;
                if (!int.TryParse(form["DrinkID"], out drinkId))
                {
                    TempData["Error"] = "Invalid Drink ID.";
                    return RedirectToAction("MenuDrinks");
                }

                var drink = _db.Drinks.FirstOrDefault(d => d.DrinkID == drinkId);
                if (drink == null)
                {
                    TempData["Error"] = "Drink not found.";
                    return RedirectToAction("MenuDrinks");
                }

                string drinkName = form["DrinkName"];
                string drinkType = form["DrinkType"];
                string category = form["Category"];
                string ingredients = form["Ingredients"];
                string priceString = form["Price"];

                // ==== Validate các trường ====
                if (string.IsNullOrWhiteSpace(drinkName))
                {
                    TempData["Error"] = "Drink name is required.";
                    return RedirectToAction("EditDrink", new { id = drinkId });
                }

                if (string.IsNullOrWhiteSpace(drinkType))
                {
                    TempData["Error"] = "Drink type is required.";
                    return RedirectToAction("EditDrink", new { id = drinkId });
                }

                if (string.IsNullOrWhiteSpace(category))
                {
                    TempData["Error"] = "Category is required.";
                    return RedirectToAction("EditDrink", new { id = drinkId });
                }

                decimal price;
                if (!decimal.TryParse(priceString, out price))
                {
                    TempData["Error"] = "Invalid price.";
                    return RedirectToAction("EditDrink", new { id = drinkId });
                }

                // Nếu là cocktail mà không nhập nguyên liệu
                if (category.ToLower() == "cocktail" && string.IsNullOrWhiteSpace(ingredients))
                {
                    TempData["Error"] = "Ingredients are required for cocktail drinks.";
                    return RedirectToAction("EditDrink", new { id = drinkId });
                }

                // ==== Gán giá trị vào drink ====
                drink.DrinkName = drinkName;
                drink.DrinkType = drinkType;
                drink.Category = category;
                drink.Price = price;
                drink.Ingredients = category.ToLower() == "cocktail" ? ingredients : null;

                // Nếu có ảnh mới
                if (ImageUpload != null && ImageUpload.ContentLength > 0)
                {
                    string extension = Path.GetExtension(ImageUpload.FileName);
                    string uniqueFileName = $"drink_{Guid.NewGuid():N}{extension}";
                    string savePath = Path.Combine(Server.MapPath("/Content/images/imagesOfMenuSection/drinks/"), uniqueFileName);

                    ImageUpload.SaveAs(savePath);
                    drink.DrinkCover = "/Content/images/imagesOfMenuSection/drinks/" + uniqueFileName;
                }

                _db.SubmitChanges();

                TempData["Success"] = "Drink updated successfully!";
                return RedirectToAction("MenuDrinks");
            }
            catch (Exception ex)
            {
                TempData["Error"] = "Error: " + ex.Message;
                return RedirectToAction("EditDrink", new { id = form["DrinkID"] });
            }
        }

        [HttpGet]
        public ActionResult DeleteDrink(int id)
        {
            if (!IsAdminLogin())
            {
                return RedirectToAction("AdminLogin", "Dashboard");
            }

            var drink = _db.Drinks.FirstOrDefault(d => d.DrinkID == id);
            if (drink == null)
            {
                TempData["Error"] = "The drink item does not exist or has been removed.";
                return RedirectToAction("MenuDrinks", "MenuManagement");
            }

            return View(drink);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        public ActionResult DeleteDrink(FormCollection form)
        {
            try
            {
                // Lấy giá trị từ form
                int drinkId = int.Parse(form["DrinkID"]);

                var drink = _db.Drinks.SingleOrDefault(f => f.DrinkID == drinkId);
                if (drink == null)
                {
                    TempData["Error"] = "The drink item does not exist or has already been deleted.";
                    return RedirectToAction("MenuDrinks");
                }

                // Soft delete
                drink.IsDisable = true;
                _db.SubmitChanges();

                TempData["Success"] = "The drink item was successfully deleted.";
                return RedirectToAction("MenuDrinks");
            }
            catch (Exception ex)
            {
                TempData["Error"] = "An error occurred while deleting the drink item: " + ex.Message;
                return RedirectToAction("MenuDrinks");
            }
        }

        public ActionResult EnableDrink(int id)
        {
            var drink = _db.Drinks.SingleOrDefault(d => d.DrinkID == id);
            if (drink == null)
            {
                TempData["Error"] = "Drink item not found.";
                return RedirectToAction("MenuDrinks");
            }

            drink.IsDisable = false;
            _db.SubmitChanges();

            TempData["Success"] = "The drink item is now available for sale again.";
            return RedirectToAction("MenuDrinks");
        }

    }
}