using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace myProject.Models
{
    public class CustomerReservation
    {
        public int BookingTableId { get; set; }
        public string GuestName { get; set; }
        public string GuestEmail { get; set; }
        public string GuestPhone { get; set; }
        public int GuestCount { get; set; }
        public DateTime? BookingDate { get; set; }
        public string BookingTime { get; set; } // Get From label of TimeSlot
        public bool? IsPayment { get; set; }
        public DateTime? CreateAt { get; set; }
        public string Note { get; set; }
        public string BookingStatus { get; set; }

        public List<Product> Menu { get; set; } 

        public string TableCode { get; set; }
    }
}