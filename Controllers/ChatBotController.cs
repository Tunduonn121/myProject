using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Configuration;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class ChatBotController : Controller
    {
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        [HttpGet]
        public JsonResult MenuFood()
        {
            try
            {

                var menuFoods = from f in _db.Foods
                                select new
                                {
                                    f.FoodName,
                                    f.Ingredients,
                                    f.PeriodMeal,
                                    f.Category,
                                    f.Price
                                };
                return Json(new
                {
                    success = true,
                    data = menuFoods.ToList()
                }, JsonRequestBehavior.AllowGet);
            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpGet]
        public JsonResult MenuDrink()
        {
            try
            {

                var menuDrink = from d in _db.Drinks
                                select new
                                {
                                    d.DrinkName,
                                    d.DrinkType,
                                    d.Category,
                                    d.Ingredients,
                                    d.Price
                                };
                return Json(new
                {
                    success = true,
                    data = menuDrink.ToList()
                }, JsonRequestBehavior.AllowGet);

            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                }, JsonRequestBehavior.AllowGet);
            }
        }

        [HttpGet]
        public JsonResult UserAccess()
        {
            try
            {

                var cus = Session["User"] as Customer;
                if(cus == null)
                {
                    return Json(new
                    {
                        userAccess = false
                    }, JsonRequestBehavior.AllowGet);
                }

                return Json(new
                {
                    userAccess = true,
                    user = cus.CustomerName,
                }, JsonRequestBehavior.AllowGet);
            }
            catch(Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = ex.Message
                }, JsonRequestBehavior.AllowGet);
            }
        }
    }
}