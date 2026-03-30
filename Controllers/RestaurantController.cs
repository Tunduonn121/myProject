using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using myProject.Models;

namespace myProject.Controllers
{
    public class RestaurantController : Controller
    {
        // GET: Restaurant
        private dbBFoodDataContext _db = new dbBFoodDataContext();

        public ActionResult Index()
        {
            var customerFeedbacks = from feedbacks in _db.FeedBacks select feedbacks;
            return View(customerFeedbacks);
        }

        public ActionResult About()
        {
            var listOfChefs = from chefs in _db.Chefs select chefs;
            return View(listOfChefs);
        }
    }
}