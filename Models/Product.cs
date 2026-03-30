using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace myProject.Models
{
    public class Product
    {
        public int ProductId { get; set; }
        public string Name { get; set; }
        public string CoverUrl { get; set; }
        public string Type { get; set; }
        public string Category { get; set; }
        public decimal ?Price { get; set; }
        public int ?Quantity { get; set; }
        public string ItemType { get; set; } // to describe the product is meals or drinks
        public string ProductStatus { get; set; }
    }
}