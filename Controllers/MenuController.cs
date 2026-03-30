using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class MenuController : Controller
    {
        // GET: Menu
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        public ActionResult Menu()
        {
            return View();
        }

        public JsonResult FoodsFilter(string period, string category, int page, int pageSize)
        {
            period = string.IsNullOrEmpty(period) ? "starter" : period;
            category = string.IsNullOrEmpty(category) ? $"Vietnamese {period}" : category;

            var query = this._db.Foods
                .Where(f => f.PeriodMeal.Equals(period) && f.Category.Equals(category) && f.IsDisable == false);

            int totalItems = query.Count();

            var foods = query
                .OrderBy(f => f.FoodID)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return Json(new
            {
                items = foods,
                total = totalItems,
                totalPage = (int)Math.Ceiling((double)totalItems / pageSize)
            }, JsonRequestBehavior.AllowGet);
        }


        public JsonResult DrinksFilter(string drinkType, string category, int page, int pageSize)
        {
            drinkType = string.IsNullOrEmpty(drinkType) ? "no-alco" : drinkType;
            category = string.IsNullOrEmpty(category) ? "juice" : category;

            var query = this._db.Drinks
                .Where(d => d.DrinkType.Equals(drinkType) && d.Category.Equals(category) && d.IsDisable == false);


            int totalItems = query.Count();

            var drinks = query
                .OrderBy(d => d.DrinkID)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return Json(new
            {
                items = drinks,
                total = totalItems,
                totalPage = (int)Math.Ceiling((double)totalItems / pageSize)
            }, JsonRequestBehavior.AllowGet);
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

    }
}