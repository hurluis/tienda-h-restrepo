import { describeCategoryRepositoryContract } from "../testing/category-repository.contract";
import { categoriesFake, productsFake } from "../testing/in-memory-ports";
import { describeProductRepositoryContract } from "../testing/product-repository.contract";

import {
  createInMemoryCategoryRepository,
  createInMemoryProductRepository,
} from "./in-memory-repositories";

describeProductRepositoryContract("memoria", createInMemoryProductRepository);
describeProductRepositoryContract("doble de prueba", productsFake);
describeCategoryRepositoryContract("memoria", createInMemoryCategoryRepository);
describeCategoryRepositoryContract("doble de prueba", categoriesFake);
