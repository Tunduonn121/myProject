using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace myProject.Models
{
    public class CustomerBooking
    {
        public int BookingId { get; set; }
        public List<Product> Products { get; set; }
        public DateTime? BookingDate { get; set; }
        public DateTime? DeliveryDate { get; set; }
        public bool? IsShip { get; set; }
        public bool? IsPayment { get; set; }
        public string PaymentMethod { get; set; }
        public string OrderStatus { get; set; }
        public string CustomerRequirement { get; set; }

        // For delivery information
        public string Recipient { get; set; }
        public string Phone { get; set; }
        public string DeliveryAddress { get; set; }

    }
}