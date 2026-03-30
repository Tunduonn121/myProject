using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace myProject.Models
{
    public class VNPayModel
    {
        public string Version { get; set; }
        public string TmnCode { get; set; }
        public string CreateDate { get; set; }
        public long Amount { get; set; }
        public string CurrCode { get; set; }
        public string TxnRef { get; set; }
        public string OrderInfo { get; set; }
        public string OrderType { get; set; }
        public string ReturnUrl { get; set; }
    }
}