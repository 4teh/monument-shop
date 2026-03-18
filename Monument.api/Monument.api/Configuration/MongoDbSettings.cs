namespace Monument.api.Configuration
{
    public class MongoDbSettings
    {
        public string ConnectionString { get; set; } = "mongodb://localhost:27017";
        public string DatabaseName { get; set; } = "MonumentDB";

        public string CategoriesCollection { get; set; } = "Categories";
        public string MaterialsCollection { get; set; } = "Materials";
        public string ProductsCollection { get; set; } = "Products";
        public string OrdersCollection { get; set; } = "Orders";
        public string SiteSettingsCollection { get; set; } = "SiteSettings";
    }
}

