using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Web;

namespace myProject.Models
{
    public class Cart
    {
        // Product information
        public int productId { get; set; }
        public string productName { get; set; }
        public string productType { get; set; }
        public string productCategoy { get; set; }
        public string productCover { get; set; }
        public decimal productPrice { get; set; }


        // Item information
        public bool isSelected { get; set; } = false;
        public int itemQuantity { get; set; }
        public string itemType { get; set; }
        public string customerRequirement { get; set; }
        public decimal TotalPrice
        {
            get { return itemQuantity * productPrice; }
        }

        public Cart() { }

        public Cart(int id, string itemType, dbBFoodDataContext db, bool isSelected = false)
        {
            this.itemType = itemType.ToLower();
            this.productId = id;
            if (this.itemType.Equals("meals"))
            {
                var product = db.Foods.Single(prod => prod.FoodID.Equals(this.productId));
                this.productName = product.FoodName;
                this.productType = product.PeriodMeal;
                this.productCategoy = product.Category;
                this.productCover = product.FoodCover;
                this.productPrice = (decimal)product.Price;
            }
            else if(this.itemType.Equals("drinks"))
            {
                var product = db.Drinks.Single(prod => prod.DrinkID.Equals(this.productId));
                this.productName = product.DrinkName;
                this.productType = product.DrinkType;
                this.productCategoy = product.Category;
                this.productCover = product.DrinkCover;
                this.productPrice = (decimal)product.Price;
            }
            this.itemQuantity = 1;
            this.isSelected = isSelected;
        }

    }
}