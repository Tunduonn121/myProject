using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace myProject.Models
{
    public class FavoriteItem
    {
        public int productId { get; set; }
        public string productName { get; set; }
        public string productCover { get; set; }
        public string productType { get; set; }
        public string productCategory { get; set; }
        public decimal productPrice { get; set; }

        public string itemType { get; set; }

        public FavoriteItem(int id, string itemType, dbBFoodDataContext db)
        {
            this.productId = id;
            this.itemType = itemType.ToLower();

            if(itemType == "meals")
            {
                var food = db.Foods.SingleOrDefault(f => f.FoodID == id);
                if(food != null)
                {
                    this.productName = food.FoodName;
                    this.productCover = food.FoodCover;
                    this.productType = food.PeriodMeal;
                    this.productCategory = food.Category;
                    this.productPrice = (decimal)food.Price;
                }
            }
            else if(itemType == "drinks")
            {
                var drink = db.Drinks.SingleOrDefault(d => d.DrinkID == id);
                if(drink != null)
                {
                    this.productName = drink.DrinkName;
                    this.productCover = drink.DrinkCover;
                    this.productType = drink.DrinkType;
                    this.productCategory = drink.Category;
                    this.productPrice = (decimal)drink.Price;
                }
            }

        }

    }
}